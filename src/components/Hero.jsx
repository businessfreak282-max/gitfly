import { Link } from "react-router-dom";

import heroImage from "../assets/hero.png";
import "../styles/hero.css";

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        {/* Left side: text and button */}
        <div className="hero-text">
          <span className="hero-tag">Welcome to Giftly</span>
          <h1>Perfect Gifts for Every Moment</h1>
          <p>Thoughtful gifts for everyone and every special occasion.</p>
          <Link to="/shop" className="btn hero-btn">
            Shop Now
          </Link>
        </div>

        {/* Right side: your main image */}
        <div className="hero-image">
          <img src={heroImage} alt="Giftly gifts" />
        </div>
      </div>
    </section>
  );
}

export default Hero;