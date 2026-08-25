import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ExploreGallery.css'

// Assuming you have these 6 images in your assets folder. 
// Adjust the paths/names based on your actual file names.
import gallery_1 from '../../assets/gallery-1.jpg'
import gallery_2 from '../../assets/gallery-2.jpg'
import gallery_3 from '../../assets/gallery-3.jpg'
import gallery_4 from '../../assets/gallery-4.jpg'
import gallery_5 from '../../assets/view-1.jpg'
import gallery_6 from '../../assets/view-2.jpg'

const ExploreGallery = () => {
  const navigate = useNavigate();

  // Scroll to top when the page loads
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="sg-page-wrapper">
      
      {/* ---------------- Hero Section ---------------- */}
      <div className="sg-hero-section">
        <span className="sg-subtitle">THE GALLERY</span>
        <h1 className="sg-title">
          Inside the house,<br />
          <span className="sg-title-gold">on every plate.</span>
        </h1>
        <p className="sg-description">
          A quiet walk through Saffron Lane — the rooms, the rituals, and the<br />
          pure-vegetarian plates that leave the kitchen each evening.
        </p>
      </div>

      {/* ---------------- Masonry Grid Section ---------------- */}
      <div className="sg-grid-container">
        {/* Column 1 */}
        <div className="sg-grid-column">
          <img src={gallery_1} alt="Saffron Lane Interior" className="sg-img-tall" />
          <img src={gallery_4} alt="Saffron Lane Chef" className="sg-img-short" />
        </div>

        {/* Column 2 */}
        <div className="sg-grid-column">
          <img src={gallery_2} alt="Plated Dish" className="sg-img-short" />
          <img src={gallery_5} alt="Main Course" className="sg-img-tall" />
        </div>

        {/* Column 3 */}
        <div className="sg-grid-column">
          <img src={gallery_3} alt="Pasta Dish" className="sg-img-short" />
          <img src={gallery_6} alt="Saffron Lane Dining" className="sg-img-tall" />
        </div>
      </div>

      {/* ---------------- Call To Action Section ---------------- */}
      <div className="sg-cta-section">
        <div className="sg-cta-divider"></div>
        <span className="sg-subtitle">EXPERIENCE IT YOURSELF</span>
        <p className="sg-cta-text">
          The gallery is only the beginning. The room, the service, and the slow unfolding of<br />
          each course are best lived in person.
        </p>
        <div className="sg-btn-group">
          <button className="sg-btn-gold" onClick={() => navigate('/reservation')}>
            RESERVE A TABLE
          </button>
          <button className="sg-btn-outline" onClick={() => navigate('/explore-more')}>
            VIEW THE MENU
          </button>
        </div>
      </div>

    </div>
  )
}

export default ExploreGallery