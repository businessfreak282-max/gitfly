import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { getProducts } from "../services/productsApi.js";
import "../styles/pages.css";

function Affordable({ addToCart }) {
  const [affordableProducts, setAffordableProducts] = useState([]);

  useEffect(() => {
    getProducts({ collection: "Affordable" }).then(setAffordableProducts);
  }, []);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Giftly Affordable</h1>
          <p>Budget-friendly gift collections. Beautiful gifts at affordable prices.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="product-grid">
            {affordableProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export default Affordable;