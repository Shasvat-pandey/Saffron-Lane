import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api';
import './Dashboard.css';

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatActivityTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dayLabel = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${dayLabel} · ${time}`;
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    reservations: 0,
    upcoming: 0,
    coversToday: 0,
    dishes: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    const token = localStorage.getItem('saffron_token');
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const [reservationsRes, menuRes, messagesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/reservations`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/api/menu`),
        fetch(`${API_BASE_URL}/api/messages`, { headers: authHeaders }),
      ]);

      if (!reservationsRes.ok || !menuRes.ok) {
        throw new Error('Unable to load dashboard data.');
      }

      const [reservationsData, menuData, messagesData] = await Promise.all([
        reservationsRes.json(),
        menuRes.json(),
        messagesRes.ok ? messagesRes.json() : Promise.resolve([]),
      ]);

      const reservations = Array.isArray(reservationsData) ? reservationsData : [];
      const menuItems = Array.isArray(menuData) ? menuData : [];
      const messages = Array.isArray(messagesData) ? messagesData : [];
      const today = getLocalToday();

      const upcoming = reservations.filter((res) => {
        const status = (res.status || '').toLowerCase();
        return res.date >= today && status !== 'cancelled' && status !== 'completed';
      }).length;

      const coversToday = reservations.reduce((total, res) => {
        const status = (res.status || '').toLowerCase();
        if (res.date === today && status !== 'cancelled') {
          return total + (Number(res.guests) || 0);
        }
        return total;
      }, 0);

      const reservationActivities = reservations.map((res) => {
        const timestamp = res.updatedAt || res.createdAt;
        const isUpdated = res.updatedAt && res.createdAt && res.updatedAt !== res.createdAt;
        return {
          id: `res-${res._id}`,
          type: 'reservation',
          rawId: res._id,
          sortTime: new Date(timestamp || res.date).getTime() || 0,
          time: formatActivityTime(timestamp),
          action: isUpdated ? `Booking ${res.status}` : 'New Booking',
          details: `Table for ${res.guests} by ${res.name} on ${res.date} at ${res.time}`,
          status: res.status,
        };
      });

      const messageActivities = messages.map((msg) => ({
        id: `msg-${msg._id}`,
        type: 'message',
        rawId: msg._id,
        sortTime: new Date(msg.createdAt).getTime() || 0,
        time: formatActivityTime(msg.createdAt),
        action: msg.isRead ? 'Message Read' : 'Message Received',
        details: `${msg.name} (${msg.phone}): ${msg.message}`,
        isRead: Boolean(msg.isRead),
      }));

      const combined = [...reservationActivities, ...messageActivities]
        .sort((a, b) => b.sortTime - a.sortTime)
        .slice(0, 12);

      setStats({
        reservations: reservations.length,
        upcoming,
        coversToday,
        dishes: menuItems.length,
      });
      setRecentActivities(combined);
      setError('');
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Unable to load live stats. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleToggleMessageRead = async (messageId, currentIsRead) => {
    const token = localStorage.getItem('saffron_token');
    try {
      const response = await fetch(`${API_BASE_URL}/api/messages/${messageId}/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ isRead: !currentIsRead }),
      });

      if (!response.ok) return;

      setRecentActivities((prev) =>
        prev.map((item) =>
          item.type === 'message' && item.rawId === messageId
            ? {
                ...item,
                isRead: !currentIsRead,
                action: !currentIsRead ? 'Message Read' : 'Message Received',
              }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to update message status:', err);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Delete this guest message?')) return;
    const token = localStorage.getItem('saffron_token');
    try {
      const response = await fetch(`${API_BASE_URL}/api/messages/${messageId}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) return;

      setRecentActivities((prev) =>
        prev.filter((item) => !(item.type === 'message' && item.rawId === messageId))
      );
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  const formatStat = (value) => (loading ? '—' : value);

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

      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      {/* ---------------- New 4-Column Stat Grid ---------------- */}
      <div className="admin-grid-new">
        <Link to="/admin-xyz/reservations" state={{ initialTab: 'ALL' }} className="admin-card-new">
          <p className="stat-new">{formatStat(stats.reservations)}</p>
          <h4>RESERVATIONS</h4>
        </Link>
        <Link to="/admin-xyz/reservations" state={{ initialTab: 'UPCOMING' }} className="admin-card-new">
          <p className="stat-new">{formatStat(stats.upcoming)}</p>
          <h4>UPCOMING</h4>
        </Link>
        <Link to="/admin-xyz/reservations" state={{ initialTab: 'TODAY' }} className="admin-card-new">
          <p className="stat-new">{formatStat(stats.coversToday)}</p>
          <h4>COVERS TODAY</h4>
        </Link>
        <Link to="/admin-xyz/menu" className="admin-card-new">
          <p className="stat-new">{formatStat(stats.dishes)}</p>
          <h4>DISHES</h4>
        </Link>
      </div>

      {/* ---------------- Live Recent Activity Section ---------------- */}
      <div className="admin-header" style={{ marginTop: '60px' }}>
        <h2 className="admin-title" style={{ fontSize: '24px' }}>Recent Activity</h2>
        <button className="dashboard-refresh-btn" onClick={fetchDashboardData} disabled={loading}>
          {loading ? 'REFRESHING...' : 'REFRESH'}
        </button>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>TIME</th>
              <th>ACTION</th>
              <th>DETAILS</th>
              <th>MANAGE</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="dashboard-empty-cell">Loading recent activity...</td>
              </tr>
            ) : recentActivities.length === 0 ? (
              <tr>
                <td colSpan="4" className="dashboard-empty-cell">No reservations or messages yet.</td>
              </tr>
            ) : (
              recentActivities.map((item) => (
                <tr key={item.id}>
                  <td>{item.time}</td>
                  <td
                    style={{
                      color: item.type === 'message' && !item.isRead ? '#c9933b' : '#f7f3ed',
                      fontFamily: 'Plus Jakarta Sans',
                      fontWeight: 600,
                    }}
                  >
                    {item.action}
                  </td>
                  <td className="activity-details-cell">{item.details}</td>
                  <td>
                    {item.type === 'message' ? (
                      <div className="activity-actions">
                        <button
                          type="button"
                          className="activity-action-btn"
                          onClick={() => handleToggleMessageRead(item.rawId, item.isRead)}
                        >
                          {item.isRead ? 'MARK UNREAD' : 'MARK READ'}
                        </button>
                        <button
                          type="button"
                          className="activity-action-btn activity-delete-btn"
                          onClick={() => handleDeleteMessage(item.rawId)}
                        >
                          DELETE
                        </button>
                      </div>
                    ) : (
                      <Link to="/admin-xyz/reservations" className="activity-action-btn activity-link-btn">
                        VIEW
                      </Link>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
