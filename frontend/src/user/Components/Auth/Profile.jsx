import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../../config/api'
import './AuthProfile.css'

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit Profile form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  // Change Password form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  // Reservation History state
  const [reservations, setReservations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('saffron_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadProfileAndHistory = useCallback(async () => {
    const token = localStorage.getItem('saffron_token');
    const storedUser = localStorage.getItem('saffron_user');

    if (!token || !storedUser) {
      navigate('/auth');
      return;
    }

    try {
      const [profileRes, reservationsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/api/user/reservations`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (profileRes.status === 401 || profileRes.status === 403) {
        localStorage.removeItem('saffron_user');
        localStorage.removeItem('saffron_token');
        navigate('/auth');
        return;
      }

      if (profileRes.ok) {
        const profileData = await profileRes.json();
        setUser(profileData);
        setName(profileData.name || '');
        setEmail(profileData.email || '');
        setPhone(profileData.phone || '');
        localStorage.setItem('saffron_user', JSON.stringify(profileData));
      } else {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setName(parsed.name || '');
        setEmail(parsed.email || '');
        setPhone(parsed.phone || '');
      }

      if (reservationsRes.ok) {
        const resData = await reservationsRes.json();
        setReservations(Array.isArray(resData) ? resData : []);
      }
    } catch (error) {
      console.error('Failed to load profile data:', error);
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setName(parsed.name || '');
      setEmail(parsed.email || '');
      setPhone(parsed.phone || '');
      setProfileMessage({ type: 'error', text: 'Unable to reach server. Showing saved details.' });
    } finally {
      setLoading(false);
      setHistoryLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadProfileAndHistory();
  }, [loadProfileAndHistory]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });
    setIsSavingProfile(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ name, email, phone }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile.');
      }

      setUser(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      setPhone(data.user.phone || '');
      localStorage.setItem('saffron_user', JSON.stringify(data.user));
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });

      // Refresh reservation history in case the email changed
      const histRes = await fetch(`${API_BASE_URL}/api/user/reservations`, {
        headers: getAuthHeaders(),
      });
      if (histRes.ok) {
        const histData = await histRes.json();
        setReservations(Array.isArray(histData) ? histData : []);
      }

      setTimeout(() => setProfileMessage({ type: '', text: '' }), 4000);
    } catch (error) {
      setProfileMessage({ type: 'error', text: error.message || 'Failed to update profile.' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (newPassword.length < 8) {
      setPasswordMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ newPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update password.');
      }

      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ type: 'success', text: 'Password updated successfully.' });
      setTimeout(() => setPasswordMessage({ type: '', text: '' }), 4000);
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error.message || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setCancellingId(id);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/reservations/${id}/cancel`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to cancel reservation.');
      }

      setReservations((prev) => prev.map((res) => (res._id === id ? data : res)));
    } catch (error) {
      console.error('Cancel reservation error:', error);
      alert(error.message || 'Unable to cancel reservation.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('saffron_user');
    localStorage.removeItem('saffron_token');
    navigate('/');
  };

  if (loading || !user) return null;

  const isAdmin = user.role === 'admin';

  return (
    <div className='profile-page'>
      <div className="auth-header">
        <span className="auth-subtitle">YOUR TABLE</span>
        <h2 className="auth-title">Welcome back.</h2>
      </div>

      <div className="profile-box">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar">{(user.name || 'G').charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <h3>{user.name}</h3>
            <p>{user.email}</p>
          </div>
        </div>

        <hr className="profile-line" />

        {isAdmin ? (
          <div className="profile-section">
            <h4 className="section-title">ADMIN ACCOUNT</h4>
            <p className="history-text">
              Manage house settings, menu items, reservations, and your admin password from the{' '}
              <span onClick={() => navigate('/admin-xyz/dashboard')}>House Console →</span>
            </p>
          </div>
        ) : (
          <>
            {/* Edit Profile */}
            <form className="profile-section" onSubmit={handleSaveProfile}>
              <h4 className="section-title">EDIT PROFILE</h4>
              <div className="auth-group">
                <label>FULL NAME</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="profile-row">
                <div className="auth-group">
                  <label>EMAIL</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="auth-group">
                  <label>PHONE</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                  />
                </div>
              </div>
              {profileMessage.text && (
                <p className={`profile-feedback ${profileMessage.type}`}>{profileMessage.text}</p>
              )}
              <button type="submit" className="btn-gold small-btn" disabled={isSavingProfile}>
                {isSavingProfile ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </form>

            <hr className="profile-line" />

            {/* Change Password */}
            <form className="profile-section" onSubmit={handleUpdatePassword}>
              <h4 className="section-title">CHANGE PASSWORD</h4>
              <div className="profile-row">
                <div className="auth-group">
                  <label>NEW PASSWORD</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="auth-group">
                  <label>CONFIRM PASSWORD</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              {passwordMessage.text && (
                <p className={`profile-feedback ${passwordMessage.type}`}>{passwordMessage.text}</p>
              )}
              <button type="submit" className="btn-outline-gold small-btn" disabled={isUpdatingPassword}>
                {isUpdatingPassword ? 'UPDATING...' : 'UPDATE PASSWORD'}
              </button>
              <p className="password-hint">Minimum 8 characters. You'll stay signed in on this device.</p>
            </form>

            <hr className="profile-line" />
          </>
        )}

        {/* Reservation History */}
        <div className="profile-section">
          <h4 className="section-title">RESERVATION HISTORY</h4>
          {historyLoading ? (
            <p className="history-text">Loading your reservations...</p>
          ) : reservations.length === 0 ? (
            <p className="history-text">
              No reservations yet. <span onClick={() => navigate('/reservation')}>Reserve a table →</span>
            </p>
          ) : (
            <div className="profile-history-list">
              {reservations.map((res) => {
                const statusLower = (res.status || '').toLowerCase();
                const canCancel = !isAdmin && (statusLower === 'pending' || statusLower === 'confirmed');
                return (
                  <div className="profile-history-item" key={res._id}>
                    <div className="history-item-main">
                      <span className="history-date">{res.date} · {res.time}</span>
                      <span className="history-meta">{res.guests} {res.guests === 1 ? 'guest' : 'guests'}</span>
                      {res.specialRequests && (
                        <span className="history-note">Note: {res.specialRequests}</span>
                      )}
                    </div>
                    <div className="history-item-right">
                      <span className={`history-status status-${statusLower}`}>{res.status}</span>
                      {canCancel && (
                        <button
                          type="button"
                          className="history-cancel-btn"
                          onClick={() => handleCancelReservation(res._id)}
                          disabled={cancellingId === res._id}
                        >
                          {cancellingId === res._id ? 'CANCELLING...' : 'CANCEL'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="profile-actions">
          <button className="btn-gold" onClick={() => navigate('/reservation')}>RESERVE A TABLE</button>
          <button className="btn-outline-gold" onClick={handleSignOut}>SIGN OUT</button>
        </div>
      </div>
    </div>
  )
}

export default Profile
