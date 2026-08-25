import React, { useState } from 'react';
import './Dashboard.css';

const Dashboard = () => {
  // Simulated data feed combining Reservations and "Write to Us" messages
  const [recentActivities] = useState([
    { 
      id: 1, 
      time: '14:30', 
      action: 'New Booking', 
      details: 'Table for 2 by Ananya R. at 19:00' 
    },
    { 
      id: 2, 
      time: '13:15', 
      action: 'Message Received', 
      details: 'Inquiry about private dining for 10 from Rahul' 
    },
    { 
      id: 3, 
      time: '11:20', 
      action: 'Booking Updated', 
      details: 'Table for 4 by Vinira S. changed to 20:00' 
    },
    { 
      id: 4, 
      time: '09:45', 
      action: 'Message Received', 
      details: 'Question regarding Jain-friendly dessert options from Priya' 
    },
  ]);

  return (
    <div>
      {/* ---------------- New House Console Header ---------------- */}
      <div className="admin-header-new">
        <span className="house-console">HOUSE CONSOLE</span>
        <h1 className="admin-title-new">
          Saffron Lane, <span className="title-managed">managed.</span>
        </h1>
        <div className="title-divider"></div>
      </div>

      {/* ---------------- New 4-Column Stat Grid ---------------- */}
      <div className="admin-grid-new">
        <div className="admin-card-new">
          <p className="stat-new">2</p>
          <h4>RESERVATIONS</h4>
        </div>
        <div className="admin-card-new">
          <p className="stat-new">0</p>
          <h4>UPCOMING</h4>
        </div>
        <div className="admin-card-new">
          <p className="stat-new">0</p>
          <h4>COVERS TODAY</h4>
        </div>
        <div className="admin-card-new">
          <p className="stat-new">23</p>
          <h4>DISHES</h4>
        </div>
      </div>

{/* ---------------- Dynamic Recent Activity Section ---------------- */}
      <div className="admin-header" style={{ marginTop: '60px' }}>
        <h2 className="admin-title" style={{ fontSize: '24px' }}>Recent Activity</h2>
      </div>

      {/* Make sure this says admin-table-container, NOT admin-card-new! */}
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>TIME</th>
              <th>ACTION</th>
              <th>DETAILS</th>
            </tr>
          </thead>
          <tbody>
            {/* Your table rows stay exactly the same */}
            <tr>
              <td>14:30</td>
              <td style={{ color: '#f7f3ed', fontFamily: 'Plus Jakarta Sans', fontWeight: 600 }}>New Booking</td>
              <td>Table for 2 by Ananya R. at 19:00</td>
            </tr>
            <tr>
              <td>13:15</td>
              <td style={{ color: '#c9933b', fontFamily: 'Plus Jakarta Sans', fontWeight: 600 }}>Message Received</td>
              <td>Inquiry about private dining for 10</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;