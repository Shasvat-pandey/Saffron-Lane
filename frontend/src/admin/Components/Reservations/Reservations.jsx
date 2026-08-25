import React, { useState, useEffect } from 'react';
import './Reservations.css';

const Reservations = () => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Updated tabs to match the exact Enum values in your Backend Schema
  const tabs = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

  // Fetch reservations from the backend when the component loads
  useEffect(() => {
    fetchReservations();
  }, []);

  const token = localStorage.getItem('saffron_token');
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const fetchReservations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/reservations', {
        headers: {
          ...authHeaders
        }
      });
      const data = await response.json();
      setReservations(data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch reservations:", error);
      setLoading(false);
    }
  };

  // Filter reservations based on the active tab
  const filteredReservations = activeTab === 'ALL' 
    ? reservations 
    : reservations.filter(res => res.status.toUpperCase() === activeTab);

  // Send the updated status to the backend
  const handleStatusChange = async (id, newStatus) => {
    // Ensure the string perfectly matches the backend schema (e.g., 'Confirmed')
    const formattedStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1).toLowerCase();

    try {
      const response = await fetch(`http://localhost:5000/api/reservations/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({ status: formattedStatus })
      });

      if (response.ok) {
        const updatedReservation = await response.json();
        // Update the screen instantly without refreshing
        setReservations(reservations.map(res => 
          res._id === id ? updatedReservation : res
        ));
      }
    } catch (error) {
      console.error("Failed to update status:", error);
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

      {/* Filter Tabs */}
      <div className="res-filter-tabs">
        {tabs.map(tab => (
          <button 
            key={tab}
            className={`res-tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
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
              {/* Changed res.seats to res.guests to match Mongoose schema */}
              <span className="res-meta">{res.time} &middot; {res.guests} seats</span>
            </div>

            {/* Middle: Guest Info */}
            <div className="res-guest-info">
              <span className="res-name">{res.name}</span>
              <span className="res-contact">{res.email} &middot; {res.phone}</span>
            </div>

            {/* Right: Status & Actions */}
            <div className="res-actions">
              <span className={`res-status-label status-${res.status.toLowerCase()}`}>
                {res.status}
              </span>
              
              <div className="res-select-wrapper">
                <select 
                  className="res-status-select" 
                  value={res.status.toLowerCase()}
                  onChange={(e) => handleStatusChange(res._id, e.target.value)}
                >
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>

          </div>
        ))}

        {filteredReservations.length === 0 && (
          <div className="res-empty">No reservations found for this status.</div>
        )}
      </div>
    </div>
  );
};

export default Reservations;