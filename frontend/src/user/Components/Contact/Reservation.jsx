import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../../config/api'
import './Reservation.css'

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const Reservation = () => {
  const navigate = useNavigate();
  const [result, setResult] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const today = getLocalToday();
  const [selectedDate, setSelectedDate] = useState(today);
  const [settings, setSettings] = useState({
    nightlyCapacity: 24,
    closingNote: '',
    announcement: '',
  });
  const [availability, setAvailability] = useState({
    capacity: 24,
    seatsLeft: 24,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/settings`);
        if (!res.ok) return;
        const data = await res.json();
        setSettings({
          nightlyCapacity: data.nightlyCapacity ?? 24,
          closingNote: data.closingNote || '',
          announcement: data.announcement || '',
        });
      } catch (err) {
        console.error('Failed to load house settings:', err);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/reservations/availability?date=${encodeURIComponent(selectedDate)}`);
        if (!res.ok) return;
        const data = await res.json();
        setAvailability({
          capacity: data.capacity ?? settings.nightlyCapacity,
          seatsLeft: data.seatsLeft ?? settings.nightlyCapacity,
        });
      } catch (err) {
        console.error('Failed to load availability:', err);
      }
    };
    fetchAvailability();
  }, [selectedDate, settings.nightlyCapacity]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setResult("Securing your table...");

    // 1. Gather all the data from the form inputs
    const formData = new FormData(event.target);
    
    // 2. Format it to exactly match your Mongoose Schema
    const reservationData = {
      name: formData.get('name'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      date: formData.get('date'),
      time: formData.get('time'),
      guests: Number(formData.get('guests')), // Ensure this is a number
      specialRequests: formData.get('notes')  // Map 'notes' to 'specialRequests'
    };

    // 3. Send it to the Express backend
    try {
      const response = await fetch(`${API_BASE_URL}/api/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationData)
      });

      if (response.ok) {
        setResult("Table Reserved Successfully! We look forward to hosting you.");
        event.target.reset(); // Clear the form
        const availRes = await fetch(`${API_BASE_URL}/api/reservations/availability?date=${encodeURIComponent(selectedDate)}`);
        if (availRes.ok) {
          const availData = await availRes.json();
          setAvailability({
            capacity: availData.capacity ?? settings.nightlyCapacity,
            seatsLeft: availData.seatsLeft ?? settings.nightlyCapacity,
          });
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        setResult(errData.message || "There was an issue securing your table. Please try again.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setResult("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false); // Re-enable the submit button
    }
  };

  return (
      <div className='reservation-section'>
        <div className="res-header">
          <span className="res-subtitle">RESERVATIONS</span>
          <h2 className="res-title">A table set for you.</h2>
          {settings.announcement && (
            <p className="res-info" style={{ color: '#f9a200', marginTop: '12px' }}>
              {settings.announcement}
            </p>
          )}
        </div>

        <div className="res-form-container">
          <form onSubmit={onSubmit}>
            <div className="form-group full-width">
              <label>FULL NAME</label>
              <input type="text" name="name" required />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>PHONE</label>
                <input type="tel" name="phone" required />
              </div>
              <div className="form-group">
                <label>EMAIL</label>
                <input type="email" name="email" required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>DATE</label>
                <input
                  type="date"
                  name="date"
                  required
                  min={today}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>TIME</label>
                <select name="time" required>
                  <option value="18:00">18:00</option>
                  <option value="19:00">19:00</option>
                  <option value="20:00">20:00</option>
                  <option value="21:00">21:00</option>
                  <option value="22:00">22:00</option>
                </select>
              </div>
            </div>

            <div className="form-group full-width">
              <label>GUESTS</label>
              <input type="number" name="guests" min="1" max={Math.max(availability.capacity, 1)} required />
            </div>

            <div className="availability-row">
              <span>
                AVAILABILITY · {selectedDate}
                {settings.closingNote ? ` · ${settings.closingNote}` : ''}
              </span>
              <span className="seats-left">{availability.seatsLeft} of {availability.capacity} seats left</span>
            </div>

            <div className="form-group full-width">
              <label>A NOTE FOR THE CHEF</label>
              <textarea name="notes" rows="2" placeholder="Occasion, dietary preferences, seating requests..."></textarea>
            </div>

            <div className="form-actions">
              <button type="submit" className="reserv-btn-outline-gold-menu" disabled={isSubmitting}>
                {isSubmitting ? 'PROCESSING...' : 'RESERVE MY TABLE'}
              </button>
              <button type="button" className="reserv-btn-outline-gold-menu" onClick={() => navigate(-1)}>BACK</button>
            </div>
            
            {/* Added dynamic color changing for success/error states */}
            <span className="form-result" style={{ 
              color: result.includes('Successfully') ? '#2ecc71' : 
                     result.includes('error') || result.includes('issue') ? '#ff4d4d' : '#f9a200',
              display: 'block', 
              marginTop: '15px', 
              textAlign: 'center' 
            }}>
              {result}
            </span>
          </form>
        </div>
      </div>
  )
}

export default Reservation