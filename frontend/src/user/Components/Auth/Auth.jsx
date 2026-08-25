import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './AuthProfile.css'


const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const name = formData.get('name') || email.split('@')[0] || 'Guest';

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch('http://localhost:5000' + endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Authentication failed. Please try again.');
      } else {
        localStorage.setItem('saffron_user', JSON.stringify(data.user));
        localStorage.setItem('saffron_token', data.token);
        const returnTo = location.state?.from || '/';
        navigate(returnTo, { replace: true });
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-page'>
      <div className="auth-header">
        <span className="auth-subtitle">GUEST HOUSE</span>
        <h2 className="auth-title">{isLogin ? 'Welcome back' : 'Join Saffron Lane'}</h2>
        <p className="auth-desc">
          {isLogin ? 'Sign in to reserve your table.' : 'Create an account to reserve your table.'}
        </p>
      </div>

      <div className="auth-box">
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="auth-group">
                <label>FULL NAME</label>
                <input type="text" name="name" required />
              </div>
              <div className="auth-group">
                <label>PHONE</label>
                <input type="tel" name="phone" placeholder="+91 ..." required />
              </div>
            </>
          )}

          <div className="auth-group">
            <label>EMAIL</label>
            <input type="email" name="email" required />
          </div>
          
          <div className="auth-group">
            <label>PASSWORD</label>
            <input type="password" name="password" required />
          </div>

          {error && <p className="auth-error-text">{error}</p>}

          <button type="submit" className="btn-gold auth-btn" disabled={loading}>
            {loading ? 'PROCESSING...' : isLogin ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button className="btn-outline-gold auth-btn">CONTINUE WITH GOOGLE</button>

        <div className="auth-footer">
          {isLogin ? (
            <p>New here? <span onClick={() => setIsLogin(false)}>Create an account</span></p>
          ) : (
            <p>Already have an account? <span onClick={() => setIsLogin(true)}>Sign in</span></p>
          )}
          <span className="back-home" onClick={() => navigate('/')}>← BACK HOME</span>
        </div>
      </div>
    </div>
  )
}

export default Auth