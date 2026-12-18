import { Link } from "react-router-dom";
import { Heart, Gift, Sparkles, PackageCheck } from "lucide-react";

import aboutImg from "../assets/about.jpg";
import "../styles/pages.css";
import "../styles/aboutpage.css";

// The four "why choose us" boxes. Edit the text freely.
const values = [
  {
    icon: <Heart size={28} />,
    title: "Made with Love",
    text: "Every gift is prepared with care and attention.",
  },
  {
    icon: <Gift size={28} />,
    title: "Gifts for Everyone",
    text: "Affordable and premium collections for every occasion.",
  },
  {
    icon: <Sparkles size={28} />,
    title: "Personalized",
    text: "Add a name, a date, or a message to make it truly yours.",
  },
  {
    icon: <PackageCheck size={28} />,
    title: "Beautiful Packaging",
    text: "Every order arrives neatly wrapped and ready to give.",
  },
];

function About() {
  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>About Giftly</h1>
          <p>Every gift tells a story.</p>
        </div>
      </section>

      {/* Our story */}
      <section className="section">
        <div className="container about-page-inner">
          <div className="about-page-image">
            <img src={aboutImg} alt="About Giftly" />
          </div>

          <div className="about-page-text">
            <h2>Our Story</h2>
            <p>
              At Giftly, we believe every gift tells a story. We create
              thoughtful, beautiful, and personalized gifts to make your
              special moments unforgettable.
            </p>
            {/* Replace this paragraph with your real business story */}
            <p>
              Whether it is a birthday, a wedding, or an anniversary, our goal
              is to help you show the people you love how much they matter.
            </p>
            <Link to="/shop" className="btn">
              Start Shopping
            </Link>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section values-section">
        <div className="container">
          <h2 className="section-title">Why Choose Giftly</h2>
          <p className="section-subtitle">What makes our gifts special</p>

          <div className="values-grid">
            {values.map((item) => (
              <div className="value-card" key={item.title}>
                <div className="value-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default About;