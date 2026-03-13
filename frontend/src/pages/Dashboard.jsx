// Student Dashboard Component
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });
  const [allComplaints, setAllComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters for recent complaints
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [filteredRecent, setFilteredRecent] = useState([]);

  const categories = ['All', 'Hostel', 'Mess', 'Transport', 'Academics', 'Others'];
  const statuses = ['All', 'Pending', 'In Progress', 'Resolved'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (allComplaints.length > 0) {
      filterComplaints();
    }
  }, [categoryFilter, statusFilter, allComplaints]);

  const filterComplaints = () => {
    let filtered = allComplaints;
    
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(c => c.category === categoryFilter);
    }
    
    if (statusFilter !== 'All') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    
    // Sort by newest first and get top 5 for the "Recent" view
    const sortedAndLimited = filtered
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
      
    setFilteredRecent(sortedAndLimited);
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/complaints/my');
      const complaints = response.data;
      
      // Calculate statistics
      setAllComplaints(complaints);
      setStats({
        totalComplaints: complaints.length,
        pending: complaints.filter(c => c.status === 'Pending').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        resolved: complaints.filter(c => c.status === 'Resolved').length
      });
      
      // Initialize recent complaints
      setFilteredRecent(complaints.slice(0, 5));
      
      setLoading(false);
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data');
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

  const renderDropdown = (title, complaintsList) => {
    return (
      <div className="stat-dropdown">
        <div className="dropdown-header">
          <h4>{title}</h4>
        </div>
        <div className="dropdown-content">
          {complaintsList && complaintsList.length > 0 ? (
            <ul>
              {complaintsList.map(c => (
                <li key={c._id} onClick={(e) => {
                  e.stopPropagation();
                  navigate('/my-complaints');
                }}>
                  <div className="complaint-dropdown-item">
                    <span className="complaint-title-trunc">{c.title}</span>
                    <span className={`badge badge-${c.status.toLowerCase().replace(' ', '')} complaint-badge-trunc`}>
                      {c.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-data">No complaints found</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome, {user.name}!</h1>
          <p className="text-muted">
            {user.rollNumber} | {user.department} | Year {user.year} | Section {user.section}
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">Total</div>
            <div className="stat-info">
              <h3>{stats.totalComplaints}</h3>
              <p>Total Complaints</p>
            </div>
            {renderDropdown('All Complaints', allComplaints)}
          </div>

          <div className="stat-card stat-pending">
            <div className="stat-icon">Pending</div>
            <div className="stat-info">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
            {renderDropdown('Pending', allComplaints.filter(c => c.status === 'Pending'))}
          </div>

          <div className="stat-card stat-progress">
            <div className="stat-icon">In Progress</div>
            <div className="stat-info">
              <h3>{stats.inProgress}</h3>
              <p>In Progress</p>
            </div>
            {renderDropdown('In Progress', allComplaints.filter(c => c.status === 'In Progress'))}
          </div>

          <div className="stat-card stat-resolved">
            <div className="stat-icon">Resolved</div>
            <div className="stat-info">
              <h3>{stats.resolved}</h3>
              <p>Resolved</p>
            </div>
            {renderDropdown('Resolved', allComplaints.filter(c => c.status === 'Resolved'))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons">
            <button 
              className="action-btn"
              onClick={() => navigate('/complaints/new')}
            >
              <span className="action-icon">+</span>
              <span>Post New Complaint</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/complaints')}
            >
              <span className="action-icon">List</span>
              <span>View All Complaints</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/my-complaints')}
            >
              <span className="action-icon">My</span>
              <span>My Complaints</span>
            </button>
            <button 
              className="action-btn"
              onClick={() => navigate('/feedback')}
            >
              <span className="action-icon">Rate</span>
              <span>Feedback Polls</span>
            </button>
          </div>
        </div>

        {/* Recent Complaints */}
        {(filteredRecent.length > 0 || categoryFilter !== 'All' || statusFilter !== 'All') && (
          <div className="recent-complaints">
            <h2>Recent Complaints</h2>
            
            {/* Filters Section */}
            <div className="filters-section card" style={{marginBottom: '20px'}}>
              <div className="filter-group">
                <label>Category:</label>
                <select 
                  className="form-control"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Status:</label>
                <select 
                  className="form-control"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="filter-info">
                Showing {filteredRecent.length} top result(s)
              </div>
            </div>

            {filteredRecent.length === 0 ? (
               <div className="empty-state" style={{padding: '30px'}}>
                 <p>No complaints match your filters.</p>
               </div>
            ) : (
              <div className="complaints-list">
                {filteredRecent.map((complaint) => (
                  <div key={complaint._id} className="complaint-item-mini">
                    <div className="complaint-mini-header">
                      <div className="flex align-center gap-1">
                         <h4>{complaint.title}</h4>
                         <span className="badge badge-category" style={{fontSize: '0.7em', padding: '2px 6px'}}>{complaint.category}</span>
                      </div>
                      <span className={`badge badge-${complaint.status.toLowerCase().replace(' ', '')}`}>
                        {complaint.status}
                      </span>
                    </div>
                    <p className="text-muted text-small">
                      {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
            
            <button 
              className="btn btn-secondary mt-2"
              onClick={() => navigate('/my-complaints')}
            >
              View All My Complaints
            </button>
          </div>
        )}

        {allComplaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">Empty</div>
            <h3>No Complaints Yet</h3>
            <p>Start by posting your first complaint</p>
            <button 
              className="btn btn-primary mt-2"
              onClick={() => navigate('/complaints/new')}
            >
              Post Complaint
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
