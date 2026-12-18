import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { getProducts } from "../services/productsApi.js";
import "../styles/pages.css";

function Premium({ addToCart }) {
  const [premiumProducts, setPremiumProducts] = useState([]);

  useEffect(() => {
    getProducts({ collection: "Premium" }).then(setPremiumProducts);
  }, []);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Giftly Premium</h1>
          <p>Luxury gift collections with premium packaging and customized gift options.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="product-grid">
            {premiumProducts.map((product) => (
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

export default Premium;