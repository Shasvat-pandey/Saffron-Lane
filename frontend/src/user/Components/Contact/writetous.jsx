import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../../config/api'
import './Reservation.css'

const WriteToUs = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    setResult("Sending...");
    const formData = new FormData(event.target);
    const payload = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      message: formData.get('message'),
    };

    try {
      // Save message to backend so it appears live in Admin Dashboard
      const backendRes = await fetch(`${API_BASE_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!backendRes.ok) {
        const errData = await backendRes.json();
        setResult(errData.message || "Failed to send message.");
        return;
      }

      // Optional email forwarding via Web3Forms if configured
      const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
      if (accessKey) {
        formData.append("access_key", accessKey);
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData
        }).catch(() => {});
      }

      setResult("Message Sent Successfully");
      event.target.reset();
    } catch (error) {
      console.error("Message submit error:", error);
      setResult("Network error. Please try again.");
    }
  };

  return (
    <div className='reservation-section'>
      <div className="res-header">
        <span className="res-subtitle">CONTACT US</span>
        <h2 className="res-title">Get in Touch With Us</h2>
      </div>

      <div className="res-form-container">
        <form onSubmit={onSubmit}>
          <div className="form-group full-width">
            <label>YOUR NAME</label>
            <input type="text" name="name" required />
          </div>
          <div className="form-group full-width">
            <label>PHONE NUMBER</label>
            <input type="tel" name="phone" required />
          </div>
          <div className="form-group full-width">
            <label>WRITE YOUR MESSAGE HERE</label>
            <textarea name="message" rows="4" required></textarea>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-gold">SUBMIT NOW</button>
            <button type="button" className="btn-outline-gold" onClick={() => navigate(-1)}>BACK</button>
          </div>
          <span className="form-result">{result}</span>
        </form>
      </div>
    </div>
  )
}

export default WriteToUs