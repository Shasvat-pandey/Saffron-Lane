import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api';
import './Reservations.css';

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const TABS = ['ALL', 'TODAY', 'UPCOMING', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

const Reservations = () => {
  const location = useLocation();
  const initialTab = TABS.includes(location.state?.initialTab) ? location.state.initialTab : 'ALL';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (TABS.includes(location.state?.initialTab)) {
      setActiveTab(location.state.initialTab);
    }
  }, [location.state]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('saffron_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchReservations = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/reservations`, {
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch reservations.');
      }

      setReservations(Array.isArray(data) ? data : []);
      setFeedback({ type: '', text: '' });
    } catch (error) {
      console.error('Failed to fetch reservations:', error);
      setFeedback({ type: 'error', text: error.message || 'Failed to load reservations.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const today = getLocalToday();

  const matchesTab = (res, tab) => {
    const status = (res.status || '').toUpperCase();
    if (tab === 'ALL') return true;
    if (tab === 'TODAY') return res.date === today && status !== 'CANCELLED';
    if (tab === 'UPCOMING') return res.date >= today && status !== 'CANCELLED' && status !== 'COMPLETED';
    return status === tab;
  };

  const filteredReservations = reservations.filter((res) => matchesTab(res, activeTab));

  const getTabCount = (tab) => reservations.filter((res) => matchesTab(res, tab)).length;

  const handleStatusChange = async (id, newStatus) => {
    const formattedStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1).toLowerCase();
    setFeedback({ type: '', text: '' });

    try {
      const response = await fetch(`${API_BASE_URL}/api/reservations/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status: formattedStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status.');
      }

      setReservations((prev) => prev.map((res) => (res._id === id ? data : res)));
      setFeedback({ type: 'success', text: `Reservation marked as ${formattedStatus}.` });
      setTimeout(() => setFeedback({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Failed to update status:', error);
      setFeedback({ type: 'error', text: error.message || 'Failed to update status.' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this reservation?')) return;
    setFeedback({ type: '', text: '' });

    try {
      const response = await fetch(`${API_BASE_URL}/api/reservations/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete reservation.');
      }

      setReservations((prev) => prev.filter((res) => res._id !== id));
      setFeedback({ type: 'success', text: 'Reservation deleted.' });
      setTimeout(() => setFeedback({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Failed to delete reservation:', error);
      setFeedback({ type: 'error', text: error.message || 'Failed to delete reservation.' });
    }
  };

  if (loading) {
    return <div style={{ color: '#c9933b', padding: '40px' }}>Loading incoming reservations...</div>;
  }

  return (
    <div>
      <div className="admin-header-new">
        <span className="house-console">FRONT DESK</span>
        <h1 className="admin-title-new">Reservations</h1>
        <div className="title-divider"></div>
      </div>

      {feedback.text && (
        <p className={`admin-feedback-banner ${feedback.type}`}>{feedback.text}</p>
      )}

      {/* Filter Tabs */}
      <div className="res-filter-tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`res-tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab} ({getTabCount(tab)})
          </button>
        ))}
      </div>

      {/* Reservations List */}
      <div className="res-list-container">
        {filteredReservations.map((res) => (
          <div className="res-card-row" key={res._id}>
            {/* Left: Date & Time */}
            <div className="res-datetime">
              <span className="res-date">{res.date}</span>
              <span className="res-meta">{res.time} &middot; {res.guests} seats</span>
            </div>

            {/* Middle: Guest Info */}
            <div className="res-guest-info">
              <span className="res-name">{res.name}</span>
              <span className="res-contact">{res.email} &middot; {res.phone}</span>
              {res.specialRequests && (
                <span className="res-note">Note: {res.specialRequests}</span>
              )}
            </div>

            {/* Right: Status & Actions */}
            <div className="res-actions">
              <span className={`res-status-label status-${(res.status || '').toLowerCase()}`}>
                {res.status}
              </span>

              <div className="res-select-wrapper">
                <select
                  className="res-status-select"
                  value={(res.status || 'pending').toLowerCase()}
                  onChange={(e) => handleStatusChange(res._id, e.target.value)}
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>

              <button
                type="button"
                className="res-delete-btn"
                onClick={() => handleDelete(res._id)}
              >
                DELETE
              </button>
            </div>
          </div>
        ))}

        {filteredReservations.length === 0 && (
          <div className="res-empty">No reservations found for this view.</div>
        )}
      </div>
    </div>
  );
};

export default Reservations;
