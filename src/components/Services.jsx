import { Link } from "react-router-dom";

import affordableImg from "../assets/affordable.jpg";
import premiumImg from "../assets/premium.jpg";

import "../styles/services.css";

function Services() {
  return (
    <section className="section services-section">
      <div className="container">
        <h2 className="section-title">Our Services</h2>
        <p className="section-subtitle">
          Choose the collection that fits your gift
        </p>

        <div className="services-grid">
          {/* Service 1: Affordable */}
          <div className="service-card">
            <div className="service-image">
              <img src={affordableImg} alt="Giftly Affordable" />
            </div>
            <div className="service-content">
              <h3>Giftly Affordable</h3>
              <p>Budget-friendly gift collections.</p>
              <p>Beautiful gifts at affordable prices.</p>
              <Link to="/affordable" className="btn">
                Explore Affordable Gifts
              </Link>
            </div>
          </div>

          {/* Service 2: Premium */}
          <div className="service-card">
            <div className="service-image">
              <img src={premiumImg} alt="Giftly Premium" />
            </div>
            <div className="service-content">
              <h3>Giftly Premium</h3>
              <p>Luxury gift collections.</p>
              <p>Premium packaging and customized gift options.</p>
              <Link to="/premium" className="btn">
                Explore Premium Gifts
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Services;