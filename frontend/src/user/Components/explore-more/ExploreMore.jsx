import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../../../config/api'
import './ExploreMore.css'

// Import the main hero image used on your home page here:
import hero_img from '../../assets/hero.jpg'

const ExploreMore = () => {
  const navigate = useNavigate();
  
  // 1. Set up state for live database items
  const [activeCategory, setActiveCategory] = useState('Starters');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Exact categories matching your backend Mongoose schema
  const categories = ['Starters', 'Mains', 'Desserts', 'Tea & Elixirs'];

  // 2. Fetch the live menu data when the page loads
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/menu`);
        const data = await response.json();
        setMenuItems(data);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch menu:", error);
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // 3. Filter items by active tab, filter out hidden items, and sort by order
  const displayedItems = menuItems
    .filter(item => item.category === activeCategory && !item.isHidden)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="menu-page">
      
      {/* ---------------- Hero Section ---------------- */}
      <div className="menu-hero" style={{ backgroundImage: `linear-gradient(to bottom, rgba(10, 7, 4, 0.8), rgba(15, 10, 6, 1)), url(${hero_img})` }}>
        <span className="menu-subtitle">THE MENU</span>
        <h1 className="menu-title">
          Written each morning,<br/>
          <span className="menu-title-gold">plated with patience.</span>
        </h1>
        <p className="menu-hero-desc">
          A pure-vegetarian tasting menu, drawn from the day's market and<br/>
          the season's mood.
        </p>
      </div>

      {/* ---------------- Category Navigation ---------------- */}
      <div className="menu-nav-container">
        <ul className="menu-categories">
          {categories.map((category) => (
            <li 
              key={category} 
              className={activeCategory === category ? 'active' : ''}
              onClick={() => setActiveCategory(category)}
              style={{ textTransform: 'uppercase' }}
            >
              {category}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- Menu Items Section ---------------- */}
      <div className="menu-content-container">
        <p className="menu-category-desc">
          {activeCategory === 'Starters' && "Small plates to open the evening — quick fire, cold smoke, garden herbs."}
          {activeCategory === 'Mains' && "The heart of the table — slow-cooked, deeply spiced, and satisfying."}
          {activeCategory === 'Desserts' && "A sweet conclusion — delicate, floral, and touched with gold."}
          {activeCategory === 'Tea & Elixirs' && "Warm comfort — rare leaves and botanical infusions."}
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', color: '#c9933b', padding: '40px' }}>
            Curating today's offerings...
          </div>
        ) : (
          <div className="menu-grid">
            {displayedItems.length === 0 ? (
              <div style={{ color: '#a09d98', fontStyle: 'italic' }}>No offerings available in this category today.</div>
            ) : (
              displayedItems.map((item) => (
                <div className="menu-item" key={item._id}>
                  <div className="menu-item-header">
                    {/* Mapped from database 'name' and 'price' */}
                    <h3 className="menu-item-title">{item.name}</h3>
                    <div className="menu-item-dots"></div>
                    <span className="menu-item-price">₹{item.price}</span>
                  </div>
                  {/* Mapped from database 'note' */}
                  <p className="menu-item-desc">{item.note}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* ---------------- Dietary & Action Section ---------------- */}
      <div className="menu-footer-section">
        <span className="dietary-title">DIETARY</span>
        <p className="dietary-desc">
          The entire kitchen is pure vegetarian. Vegan, gluten-free, and Jain-friendly<br/>
          preparations are available on request — please note them with your reservation and<br/>
          we'll write the evening for you.
        </p>
        <div className="menu-actions">
          <button className="btn-outline-gold-menu" onClick={() => navigate('/reservation')}>RESERVE A TABLE</button>
          <button className="exp-btn-outline-gold" onClick={() => navigate('/')}>BACK HOME</button>
        </div>
      </div>

    </div>
  )
}

export default ExploreMore