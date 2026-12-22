import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../../config/api';
import './AdminLogin.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Invalid credentials. Authorized personnel only.');
        return;
      }

      if (!data.user || data.user.role !== 'admin') {
        setError('Access denied. Authorized admin credentials required.');
        return;
      }

      localStorage.setItem('saffron_user', JSON.stringify(data.user));
      localStorage.setItem('saffron_token', data.token);
      navigate('/admin-xyz/dashboard');
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <div className="admin-brand" style={{ marginBottom: '10px' }}>
          <span className="star">✦</span> SAFFRON ADMIN
        </div>
        <h2 className="admin-title-new" style={{ fontSize: '24px', textAlign: 'center', marginBottom: '40px' }}>
          House Console
        </h2>
        
        <form onSubmit={handleLogin}>
          <div className="edit-group">
            <label>AUTHORIZED EMAIL</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          
          <div className="edit-group" style={{ marginBottom: '15px' }}>
            <label>PASSWORD</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          {error && <p className="admin-error-text">{error}</p>}
          
          <button type="submit" className="btn-gold" style={{ width: '100%', marginTop: '20px' }}>
            ACCESS CONSOLE
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;