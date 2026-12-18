import { useState } from "react";
import { Gift, ShoppingBag, Check } from "lucide-react";

import "../styles/productcard.css";

function ProductCard({ product, addToCart }) {
  // true = the extra details are visible
  const [showDetails, setShowDetails] = useState(false);
  // true = shows "Added!" for a moment after clicking Add to Cart
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToCart(product);
    setAdded(true);
    // Go back to normal after 1.5 seconds
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="product-card">
      {/* Product image (or a pink placeholder if there is no image yet) */}
      <div className="product-image">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="product-placeholder">
            <Gift size={48} />
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="product-price">৳ {product.price}</p>
        <p className="product-desc">{product.description}</p>

        {/* Extra details, shown when View Details is clicked */}
        {showDetails && (
          <p className="product-details">
            {product.details || "More details coming soon."}
          </p>
        )}

        <div className="product-buttons">
          <button
            className="btn btn-outline"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? "Hide Details" : "View Details"}
          </button>

          <button className="btn" onClick={handleAdd}>
            {added ? <Check size={16} /> : <ShoppingBag size={16} />}
            {added ? "Added!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;