import { Link } from "react-router-dom";

import birthdayImg from "../assets/birthday.jpg";
import weddingImg from "../assets/wedding.jpg";
import anniversaryImg from "../assets/anniversary.jpg";
import personalizedImg from "../assets/personalized.jpg";

import "../styles/categories.css";

// The four category cards.
// "slug" is the web address part: /shop/birthday, /shop/wedding ...
const categories = [
  { name: "Birthday", slug: "birthday", image: birthdayImg },
  { name: "Wedding", slug: "wedding", image: weddingImg },
  { name: "Anniversary", slug: "anniversary", image: anniversaryImg },
  { name: "Personalized", slug: "personalized", image: personalizedImg },
];

function Categories() {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Shop by Categories</h2>
        <p className="section-subtitle">
          Find the perfect gift for every occasion
        </p>

        <div className="category-grid">
          {/* .map() creates one card for each category in the list above */}
          {categories.map((category) => (
            <Link
              to={"/shop/" + category.slug}
              className="category-card"
              key={category.slug}
            >
              <img src={category.image} alt={category.name} />
              <div className="category-name">
                <h3>{category.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Categories;