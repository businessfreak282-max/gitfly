import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProductCard from "../components/ProductCard.jsx";
import { getCategories, getProducts } from "../services/productsApi.js";
import "../styles/pages.css";

function Shop({ addToCart }) {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getProducts(category ? { category } : {}).then(setProducts);
  }, [category]);

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  const filters = [
    { label: "All", slug: "" },
    ...categories.map((item) => ({ label: item.name, slug: item.slug })),
  ];

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      `${product.name} ${product.description}`.toLowerCase().includes(term)
    );
  }, [products, search]);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Shop</h1>
          <p>Browse all our gifts and find the perfect one.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Category filter buttons */}
          <div className="filter-bar">
            {filters.map((filter) => (
              <Link
                key={filter.label}
                to={filter.slug ? "/shop/" + filter.slug : "/shop"}
                className={
                  (category || "") === filter.slug
                    ? "filter-btn active"
                    : "filter-btn"
                }
              >
                {filter.label}
              </Link>
            ))}
          </div>
          <div className="product-search">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search gifts..."
              aria-label="Search gifts"
            />
          </div>

          {/* Product cards */}
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  addToCart={addToCart}
                />
              ))}
            </div>
          ) : (
            <p className="empty-message">No products found in this category.</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Shop;