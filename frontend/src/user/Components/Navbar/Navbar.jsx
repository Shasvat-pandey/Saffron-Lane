import React, { useEffect, useState, useRef } from "react";
import "./Navbar.css";
import logo from "../../assets/logo.png";
import { Link as ScrollLink, animateScroll as scroll } from "react-scroll";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [sticky, setSticky] = useState(false);
  const [mobilemenu, setMobilemenu] = useState(false);
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const profileRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Sync logged-in user and close mobile drawer/dropdown on route change
  useEffect(() => {
    const loggedInUser = localStorage.getItem("saffron_user");
    if (loggedInUser) {
      try {
        setUser(JSON.parse(loggedInUser));
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setMobilemenu(false);
    setDropdownOpen(false);
  }, [location]);

  // Sticky navbar on scroll
  useEffect(() => {
    const handleScroll = () => {
      setSticky(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll & support Escape key when mobile drawer is open
  useEffect(() => {
    if (!mobilemenu) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobilemenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobilemenu]);

  // Close profile dropdown when clicking outside (important for touch devices)
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [dropdownOpen]);

  const togglemenu = () => {
    setMobilemenu((prev) => !prev);
  };

  const closeMenu = () => {
    setMobilemenu(false);
    setDropdownOpen(false);
  };

  const handleSectionClick = (sectionTarget) => {
    closeMenu();
    if (location.pathname !== "/") {
      navigate("/", { state: { targetSection: sectionTarget } });
    }
  };

  const handleLogoClick = (e) => {
    closeMenu();
    if (location.pathname === "/") {
      e.preventDefault();
      scroll.scrollToTop({ duration: 500, smooth: "easeInOutQuart" });
    } else {
      handleSectionClick("hero");
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem("saffron_user");
    localStorage.removeItem("saffron_token");
    setUser(null);
    closeMenu();
    navigate("/");
  };

  return (
    <>
      {mobilemenu && (
        <div
          className="nav-backdrop"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <nav className={sticky ? "dark-nav" : ""} aria-label="Primary Navigation">
        <div className="nav-left-wrapper">
          <button
            type="button"
            className={`hamburger-icon ${mobilemenu ? "active" : ""}`}
            onClick={togglemenu}
            aria-label={mobilemenu ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobilemenu}
            aria-controls="primary-nav-menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <Link to="/" onClick={handleLogoClick} className="nav-brand">
            <img src={logo} alt="Saffron Lane Logo" className="logo-small" />
            <span className="brand-title">SAFFRON LANE</span>
          </Link>
        </div>

        <ul
          id="primary-nav-menu"
          className={mobilemenu ? "show-mobile-menu" : "hide-mobile-menu"}
        >
          <li>
            <ScrollLink
              to="hero"
              smooth={true}
              offset={0}
              duration={500}
              onClick={() => handleSectionClick("hero")}
            >
              HOME
            </ScrollLink>
          </li>
          <li>
            <ScrollLink
              to="programs"
              smooth={true}
              offset={-100}
              duration={500}
              onClick={() => handleSectionClick("programs")}
            >
              OFFERINGS
            </ScrollLink>
          </li>
          <li>
            <ScrollLink
              to="about"
              smooth={true}
              offset={-100}
              duration={500}
              onClick={() => handleSectionClick("about")}
            >
              PHILOSOPHY
            </ScrollLink>
          </li>
          <li>
            <Link
              to="/explore-more"
              onClick={closeMenu}
            >
              MENU
            </Link>
          </li>
          <li>
            <ScrollLink
              to="campus"
              smooth={true}
              offset={-100}
              duration={500}
              onClick={() => handleSectionClick("campus")}
            >
              GALLERY
            </ScrollLink>
          </li>

          {/* Dynamic Auth Button / Avatar with Dropdown */}
          <li className="nav-auth-item">
            {user ? (
              <div
                className="nav-profile-container"
                ref={profileRef}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches && window.innerWidth >= 768) {
                    setDropdownOpen(true);
                  }
                }}
                onMouseLeave={() => {
                  if (window.matchMedia("(hover: hover)").matches && window.innerWidth >= 768) {
                    setDropdownOpen(false);
                  }
                }}
              >
                <button
                  type="button"
                  className="nav-avatar"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={dropdownOpen}
                >
                  {(user.name || "G").charAt(0).toUpperCase()}
                </button>

                {/* Always expanded inside mobile drawer, dropdown on tablet/desktop */}
                <div className={`nav-dropdown ${dropdownOpen ? "open" : ""}`}>
                  <Link to="/profile" onClick={closeMenu}>
                    Profile
                  </Link>
                  <button
                    type="button"
                    className="nav-dropdown-signout"
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/auth"
                state={{ from: location.pathname }}
                onClick={closeMenu}
                className="nav-link-sign"
              >
                SIGN IN
              </Link>
            )}
          </li>

          {/* Reserve Button */}
          {location.pathname !== "/reservation" && (
            <li className="nav-reserve-item">
              <Link
                to={user ? "/reservation" : "/auth"}
                state={user ? undefined : { from: location.pathname }}
                onClick={closeMenu}
                className="btn-reserve-nav"
              >
                RESERVE
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
};

export default Navbar;
