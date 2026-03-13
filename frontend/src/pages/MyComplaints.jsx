// MyComplaints.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import './Complaints.css';

const MyComplaints = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      const response = await api.get('/complaints/my');
      setComplaints(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Fetch my complaints error:', error);
      toast.error('Failed to load your complaints');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container complaints-container">
      {/* Header */}
      <div className="page-header">
        <h1>My Complaints</h1>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/complaints/new')}
        >
          + Post New Complaint
        </button>
      </div>

      {/* Empty State */}
      {complaints.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">😔</div>
          <h3>No Complaints Yet</h3>
          <p>You haven't posted any complaints yet.</p>
          <button
            className="btn btn-primary mt-2"
            onClick={() => navigate('/complaints/new')}
          >
            Post Your First Complaint
          </button>
        </div>
      ) : (
        <div className="complaints-list">
          {complaints.map((c) => (
            <div key={c._id} className="complaint-card card">
              {/* Header: Category & Status */}
              <div className="complaint-header">
                <div className="complaint-meta">
                  <span className="badge badge-category">{c.category}</span>
                  <span
                    className={`badge badge-${c.status
                      .toLowerCase()
                      .replace(/\s+/g, '')}`}
                  >
                    {c.status}
                  </span>
                </div>
                <span className="complaint-date">
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Content */}
              <h3 className="complaint-title">{c.title}</h3>
              <p className="complaint-description">{c.description}</p>

              {/* Optional Location */}
              {c.location && (
                <p>
                  <strong>Location:</strong> {c.location}
                </p>
              )}

              {/* Optional Proof Image */}
              {c.proofImage && (
                <div className="proof-image">
                  <strong>Proof:</strong>
                  <img
                    src={c.proofImage}
                    alt="Complaint Proof"
                    style={{
                      maxWidth: '200px',
                      marginTop: '10px',
                      borderRadius: '4px',
                    }}
                  />
                </div>
              )}

              {/* Admin Response */}
              {c.adminResponse && (
                <div className="admin-response">
                  <strong>Management Response:</strong>
                  <p>{c.adminResponse}</p>
                </div>
              )}

              {/* Stats */}
              <div className="complaint-stats">
                <span>Agrees: {c.agrees?.length || 0}</span>
                <span>Disagrees: {c.disagrees?.length || 0}</span>
                <span>Comments: {c.comments?.length || 0}</span>
              </div>

              {/* Comments */}
              {c.comments && c.comments.length > 0 && (
                <div className="comments-section">
                  <h4>Comments:</h4>
                  {c.comments.map((comment, idx) => (
                    <div key={idx} className="comment-item">
                      <p>{comment.text}</p>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;