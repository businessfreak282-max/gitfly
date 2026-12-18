import { Link } from "react-router-dom";

import aboutImg from "../assets/about.jpg";
import "../styles/about.css";

function About() {
  return (
    <section className="section">
      <div className="container about-inner">
        {/* Left side: image */}
        <div className="about-image">
          <img src={aboutImg} alt="About Giftly" />
        </div>

        {/* Right side: text and button */}
        <div className="about-text">
          <span className="about-tag">About Giftly</span>
          <h2>Every Gift Tells a Story</h2>
          <p>
            At Giftly, we believe every gift tells a story. We create
            thoughtful, beautiful, and personalized gifts to make your special
            moments unforgettable.
          </p>
          <Link to="/about" className="btn">
            Explore More About Us
          </Link>
        </div>
      </div>
    </section>
  );
}

export default About;