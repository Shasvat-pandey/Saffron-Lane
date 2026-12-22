import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import './Settings.css';

const Settings = () => {
  // General Settings State
  const [nightlyCapacity, setNightlyCapacity] = useState(24);
  const [firstSeating, setFirstSeating] = useState('18:00');
  const [closingNote, setClosingNote] = useState('Last seating at 22:00');
  const [announcement, setAnnouncement] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState({ type: '', text: '' });

  // Password Reset State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState({ type: '', text: '' });

  const getAuthHeaders = () => {
    const token = localStorage.getItem('saffron_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/settings`);
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load settings.');
        }

        setNightlyCapacity(data.nightlyCapacity ?? 24);
        setFirstSeating(data.firstSeating || '18:00');
        setClosingNote(data.closingNote || 'Last seating at 22:00');
        setAnnouncement(data.announcement || '');
      } catch (error) {
        console.error('Failed to fetch settings:', error);
        setSettingsMessage({ type: 'error', text: 'Unable to load current settings from server.' });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Handle General Settings Save
  const handleSave = async (e) => {
    e.preventDefault();
    setSettingsMessage({ type: '', text: '' });
    setIsSaving(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          nightlyCapacity: Number(nightlyCapacity),
          firstSeating,
          closingNote,
          announcement,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to save settings.');
      }

      setNightlyCapacity(data.nightlyCapacity);
      setFirstSeating(data.firstSeating);
      setClosingNote(data.closingNote);
      setAnnouncement(data.announcement);
      setSettingsMessage({ type: 'success', text: 'Settings saved successfully.' });
      setTimeout(() => setSettingsMessage({ type: '', text: '' }), 4000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSettingsMessage({ type: 'error', text: error.message || 'Failed to save settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Password Reset
  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setResetMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setResetMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setResetMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }

    setIsResetting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update password.');
      }

      setResetMessage({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setResetMessage({ type: '', text: '' }), 4000);
    } catch (error) {
      console.error('Password reset error:', error);
      setResetMessage({ type: 'error', text: error.message || 'Failed to update password.' });
    } finally {
      setIsResetting(false);
    }
  };

  if (loading) {
    return <div style={{ color: '#c9933b', padding: '40px' }}>Loading configuration...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="admin-header-new">
        <span className="house-console">CONFIGURATION</span>
        <h1 className="admin-title-new">Settings</h1>
        <div className="title-divider"></div>
      </div>

      {/* Settings Grid Layout */}
      <div className="settings-layout">
        {/* Left Column: The House Settings */}
        <div className="settings-card">
          <h3 className="settings-section-title">THE HOUSE</h3>

          <form onSubmit={handleSave}>
            <div className="settings-group">
              <label>NIGHTLY SEAT CAPACITY</label>
              <input
                type="number"
                min="1"
                value={nightlyCapacity}
                onChange={(e) => setNightlyCapacity(e.target.value)}
                required
              />
            </div>

            <div className="settings-group">
              <label>FIRST SEATING</label>
              <input
                type="time"
                value={firstSeating}
                onChange={(e) => setFirstSeating(e.target.value)}
                required
              />
            </div>

            <div className="settings-group">
              <label>CLOSING NOTE</label>
              <input
                type="text"
                value={closingNote}
                onChange={(e) => setClosingNote(e.target.value)}
                required
              />
            </div>

            <div className="settings-group">
              <label>
                ANNOUNCEMENT <span className="label-sub">(SHOWN TO GUESTS WHEN RESERVING)</span>
              </label>
              <textarea
                rows="4"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                placeholder="Enter any special announcements..."
              ></textarea>
            </div>

            {settingsMessage.text && (
              <p className={`reset-message ${settingsMessage.type}`}>
                {settingsMessage.text}
              </p>
            )}

            <button type="submit" className="settings-save-btn" disabled={isSaving}>
              {isSaving ? 'SAVING...' : 'SAVE SETTINGS'}
            </button>
          </form>
        </div>

        {/* Right Column: Security / Password Reset */}
        <div className="settings-card">
          <h3 className="settings-section-title">SECURITY</h3>

          <form onSubmit={handlePasswordReset}>
            <div className="settings-group">
              <label>CURRENT PASSWORD</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="settings-group">
              <label>NEW PASSWORD</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="settings-group">
              <label>CONFIRM NEW PASSWORD</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {resetMessage.text && (
              <p className={`reset-message ${resetMessage.type}`}>
                {resetMessage.text}
              </p>
            )}

            <button type="submit" className="settings-save-btn btn-outline" disabled={isResetting}>
              {isResetting ? 'UPDATING...' : 'UPDATE PASSWORD'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
