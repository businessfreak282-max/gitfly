
import { useState } from "react";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

import "../styles/pages.css";
import "../styles/contact.css";

function Contact() {
  // What the customer types in the form
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  // true = show the "thank you" message
  const [sent, setSent] = useState(false);

  // Runs every time the customer types in a box
  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  // Runs when the form is submitted
  function handleSubmit(event) {
    event.preventDefault(); // stops the page from reloading
    console.log("Form data:", formData); // for now, we only log it
    setSent(true);
    setFormData({ name: "", email: "", phone: "", message: "" });
  }

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Contact Us</h1>
          <p>We would love to hear from you. Send us a message anytime.</p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-inner">
          {/* Left side: contact information (replace with your real details) */}
          <div className="contact-info">
            <h2>Get in Touch</h2>
            <ul>
              <li>
                <MapPin size={22} />
                <span> Sylhet, Bangladesh</span>
              </li>
              <li>
                <Phone size={22} />
                <span>+880 1616426613</span>
              </li>
              <li>
                <Mail size={22} />
                <span>giftlysylhet@gmail.com</span>
              </li>
              <li>
                <Clock size={22} />
                <span>Always open</span>
              </li>
            </ul>
          </div>

          {/* Right side: inquiry form */}
          <form className="contact-form" onSubmit={handleSubmit}>
            <h2>Send an Inquiry</h2>

            {sent && (
              <p className="form-success">
                Thank you! Your message has been received.
              </p>
            )}

            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
            />
            <textarea
              name="message"
              rows="5"
              placeholder="Tell us what gift you are looking for..."
              value={formData.message}
              onChange={handleChange}
              required
            ></textarea>

            <button type="submit" className="btn">
              Send Message
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

export default Contact;
