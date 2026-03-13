// routes/complaints.js

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Complaint = require('../models/Complaint');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// --------------------- Multer Setup ---------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // uploads folder in backend root
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  }
});
const upload = multer({ storage });

// --------------------- Helper to get full image URL ---------------------
function getFullImageUrl(req, filename) {
  return filename ? `${req.protocol}://${req.get('host')}/uploads/${filename}` : null;
}

// --------------------- Create Complaint (Student Only) ---------------------
router.post('/', authMiddleware, upload.single('proofImage'), async (req, res) => {
  try {
    const { title, description, category, location } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({ message: 'Please provide all required fields including location' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a proof image' });
    }

    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can post complaints' });
    }

    const complaint = new Complaint({
      title,
      description,
      category,
      location: location,
      proofImage: req.file.filename,
      studentId: req.user.userId
    });

    await complaint.save();

    res.status(201).json({
      message: 'Complaint posted successfully',
      complaint: {
        ...complaint.toObject(),
        proofImage: getFullImageUrl(req, complaint.proofImage)
      }
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(500).json({ message: 'Server error while creating complaint' });
  }
});

// --------------------- Get All Complaints (Feed) ---------------------
router.get('/', authMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });

    const mappedComplaints = complaints.map(c => ({
      _id: c._id,
      title: c.title,
      description: c.description,
      category: c.category,
      location: c.location,
      status: c.status,
      adminResponse: c.adminResponse,
      agrees: c.agrees,
      disagrees: c.disagrees,
      comments: c.comments,
      proofImage: getFullImageUrl(req, c.proofImage),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    res.json(mappedComplaints);
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
});

// --------------------- Get Logged-in Student Complaints ---------------------
router.get('/my', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'This endpoint is for students only' });
    }

    const complaints = await Complaint.find({ studentId: req.user.userId }).sort({ createdAt: -1 });

    const mappedComplaints = complaints.map(c => ({
      _id: c._id,
      title: c.title,
      description: c.description,
      category: c.category,
      location: c.location,
      status: c.status,
      adminResponse: c.adminResponse,
      agrees: c.agrees,
      disagrees: c.disagrees,
      comments: c.comments,
      proofImage: getFullImageUrl(req, c.proofImage),
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    res.json(mappedComplaints);
  } catch (error) {
    console.error('Get my complaints error:', error);
    res.status(500).json({ message: 'Server error while fetching your complaints' });
  }
});
// --------------------- Agree to Complaint ---------------------
router.post('/:id/agree', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Remove from disagrees if present
    complaint.disagrees = complaint.disagrees.filter(id => id.toString() !== req.user.userId);
    
    // Add to agrees if not already present
    if (!complaint.agrees.includes(req.user.userId)) {
      complaint.agrees.push(req.user.userId);
    }
    
    await complaint.save();
    res.json({ message: 'Agreed successfully' });
  } catch (error) {
    console.error('Agree error:', error);
    res.status(500).json({ message: 'Server error while agreeing to complaint' });
  }
});

// --------------------- Disagree to Complaint ---------------------
router.post('/:id/disagree', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    // Remove from agrees if present
    complaint.agrees = complaint.agrees.filter(id => id.toString() !== req.user.userId);
    
    // Add to disagrees if not already present
    if (!complaint.disagrees.includes(req.user.userId)) {
      complaint.disagrees.push(req.user.userId);
    }
    
    await complaint.save();
    res.json({ message: 'Disagreed successfully' });
  } catch (error) {
    console.error('Disagree error:', error);
    res.status(500).json({ message: 'Server error while disagreeing to complaint' });
  }
});

// --------------------- Comment on Complaint ---------------------
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.comments.push({
      userId: req.user.userId,
      text: text.trim()
    });

    await complaint.save();
    res.json({ message: 'Comment added successfully', complaint });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ message: 'Server error while commenting on complaint' });
  }
});

// --------------------- Update Complaint Status (Admin Only) ---------------------
router.put('/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, adminResponse } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (status) complaint.status = status;
    if (adminResponse !== undefined) complaint.adminResponse = adminResponse;

    await complaint.save();

    res.json({
      message: 'Complaint updated successfully',
      complaint: {
        _id: complaint._id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        location: complaint.location,
        status: complaint.status,
        adminResponse: complaint.adminResponse,
        agrees: complaint.agrees,
        disagrees: complaint.disagrees,
        comments: complaint.comments,
        proofImage: getFullImageUrl(req, complaint.proofImage),
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt
      }
    });
  } catch (error) {
    console.error('Update complaint error:', error);
    res.status(500).json({ message: 'Server error while updating complaint' });
  }
});

// --------------------- Delete Complaint (Admin Only) ---------------------
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({ message: 'Server error while deleting complaint' });
  }
});

module.exports = router;