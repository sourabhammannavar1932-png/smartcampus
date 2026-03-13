// server.js - Fully Corrected

// ------------------------------
// Import required modules
// ------------------------------
const express = require('express');
const path = require('path');

const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// ------------------------------
// Initialize Express app
// ------------------------------
const app = express();

// ------------------------------
// Middlewares
// ------------------------------
// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration (allow all origins)
app.use(cors({ origin: "*", credentials: true }));

// Serve uploaded files (so frontend/admin can access proof images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ------------------------------
// Import routes
// ------------------------------
const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const feedbackRoutes = require('./routes/feedback');

// ------------------------------
// MongoDB Connection
// ------------------------------
mongoose.connect(process.env.MONGO_URL, { dbName: "CampusVoice" })
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    seedAdminAccount(); // Create default admin account if not exists
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// ------------------------------
// Seed default admin account
// ------------------------------
async function seedAdminAccount() {
  try {
    const User = require('./models/User');
    const existingAdmin = await User.findOne({ email: 'management@rcee.ac.in' });

    if (!existingAdmin) {
      const admin = new User({
        email: 'management@rcee.ac.in',
        password: '1234', // In production, hash this password!
        role: 'admin',
        name: 'Management',
        department: 'Management'
      });
      await admin.save();
      console.log('✅ Default management account created: management@rcee.ac.in / 1234');
    } else {
      console.log('✅ Management account already exists');
    }
  } catch (error) {
    console.error('❌ Error seeding management account:', error);
  }
}

// ------------------------------
// API Routes
// ------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/feedback', feedbackRoutes);

// ------------------------------
// Root endpoint
// ------------------------------
app.get('/', (req, res) => {
  res.json({ message: 'Campus Complaint System API is running!' });
});

// ------------------------------
// Error handling middleware
// ------------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// ------------------------------
// Start server
// ------------------------------

console.log("Uploads folder path:", path.join(__dirname, "uploads"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});