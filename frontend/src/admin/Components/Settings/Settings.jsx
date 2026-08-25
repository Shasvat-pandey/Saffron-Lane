import React, { useState } from 'react';
import './Settings.css';

const Settings = () => {
  // General Settings State
  const [isSaving, setIsSaving] = useState(false);

  // Password Reset State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState({ type: '', text: '' });

  // Handle General Settings Save
  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert("Settings saved successfully!"); 
    }, 1000);
  };

  // Handle Password Reset
  const handlePasswordReset = (e) => {
    e.preventDefault();
    setResetMessage({ type: '', text: '' }); // Clear previous messages

    // Basic Validation
    if (newPassword !== confirmPassword) {
      setResetMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setResetMessage({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }

    setIsResetting(true);
    
    // Simulate API Call for password reset
    setTimeout(() => {
      setIsResetting(false);
      setResetMessage({ type: 'success', text: 'Password updated successfully.' });
      
      // Clear the form fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Clear the success message after 4 seconds
      setTimeout(() => setResetMessage({ type: '', text: '' }), 4000);
    }, 1500);
  };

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
              <input type="number" defaultValue="24" required />
            </div>

            <div className="settings-group">
              <label>FIRST SEATING</label>
              <input type="time" defaultValue="18:00" required />
            </div>

            <div className="settings-group">
              <label>CLOSING NOTE</label>
              <input type="text" defaultValue="Last seating at 22:00" required />
            </div>

            <div className="settings-group">
              <label>
                ANNOUNCEMENT <span className="label-sub">(SHOWN TO GUESTS WHEN RESERVING)</span>
              </label>
              <textarea rows="4" placeholder="Enter any special announcements..."></textarea>
            </div>

            <button type="submit" className="settings-save-btn">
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

            {/* Display Error or Success Messages */}
            {resetMessage.text && (
              <p className={`reset-message ${resetMessage.type}`}>
                {resetMessage.text}
              </p>
            )}

            <button type="submit" className="settings-save-btn btn-outline">
              {isResetting ? 'UPDATING...' : 'UPDATE PASSWORD'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Settings;