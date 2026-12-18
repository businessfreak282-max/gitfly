import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";

import logo from "../assets/logo.png";
import "../styles/footer.css";

// Instagram and Facebook icons drawn by hand (SVG),
// because newer Lucide versions no longer include brand icons.
function InstagramIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        {/* Column 1: logo + description + social links */}
        <div className="footer-brand">
          <img src={logo} alt="Giftly logo" className="footer-logo" />
          <p>
            Thoughtful, beautiful, and personalized gifts to make your special
            moments unforgettable.
          </p>

          <div className="footer-social">
            {/* Replace # with your real page links */}
            <a href="#" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href="#" aria-label="Facebook">
              <FacebookIcon />
            </a>
          </div>
        </div>

        {/* Column 2: quick links */}
        <div>
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/shop">Shop</Link>
            </li>
            <li>
              <Link to="/affordable">Giftly Affordable</Link>
            </li>
            <li>
              <Link to="/premium">Giftly Premium</Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: contact info (placeholders) */}
        <div>
          <h3>Contact Us</h3>
          <ul className="footer-contact">
            <li>
              <MapPin size={18} />
              <span>Your Address, City, Bangladesh</span>
            </li>
            <li>
              <Phone size={18} />
              <span>+880 1XXX-XXXXXX</span>
            </li>
            <li>
              <Mail size={18} />
              <span>hello@giftly.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {year} Giftly. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;