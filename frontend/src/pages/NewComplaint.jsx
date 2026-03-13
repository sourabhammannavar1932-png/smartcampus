import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import './Complaints.css';

const NewComplaint = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    proofImage: null
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = ['Hostel', 'Mess', 'Transport', 'Academics', 'Others'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, proofImage: file });
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setFormData({ ...formData, proofImage: null });
      setPreviewUrl('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.category || !formData.location || !formData.proofImage) {
      toast.error('Please fill in all required fields and upload an image');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('location', formData.location);
      if (formData.proofImage) {
        data.append('proofImage', formData.proofImage);
      }

      await api.post('/complaints', data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('Complaint posted successfully!');
      navigate('/complaints');
    } catch (error) {
      console.error('Post complaint error:', error);
      toast.error(error.response?.data?.message || 'Failed to post complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="form-container card">
        <h1>Post New Complaint</h1>
        <p className="text-muted mb-2">Your identity will remain anonymous in the public feed</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              className="form-control"
              placeholder="Brief title for your complaint"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Describe your complaint in detail..."
              value={formData.description}
              onChange={handleChange}
              rows="6"
            />
          </div>

          {/* ---------- Location & Proof Fields ---------- */}
          <div className="form-group">
            <label>Location *</label>
            <input
              type="text"
              name="location"
              className="form-control"
              placeholder="Enter complaint location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Upload Proof Image *</label>
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={handleFileChange}
              required
            />
            {previewUrl && (
              <div style={{ marginTop: '15px', textAlign: 'center' }}>
                <p className="text-muted" style={{ fontSize: '13px', marginBottom: '8px' }}>Image Preview:</p>
                <img 
                  src={previewUrl} 
                  alt="Proof Preview" 
                  style={{ 
                    maxHeight: '200px', 
                    borderRadius: '8px', 
                    border: '1px solid #ddd', 
                    objectFit: 'contain' 
                  }} 
                />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary btn-large"
              disabled={loading}
            >
              {loading ? <div className="spinner spinner-small"></div> : 'Post Complaint'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary btn-large"
              onClick={() => navigate('/complaints')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewComplaint;