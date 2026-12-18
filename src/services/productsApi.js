import staticProducts from "../data/products.js";
import birthdayImage from "../assets/birthday.jpg";
import weddingImage from "../assets/wedding.jpg";
import anniversaryImage from "../assets/anniversary.jpg";
import personalizedImage from "../assets/personalized.jpg";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const categoryImages = {
  "birthday.jpg": birthdayImage,
  "wedding.jpg": weddingImage,
  "anniversary.jpg": anniversaryImage,
  "personalized.jpg": personalizedImage,
};

function imageFor(product) {
  if (!product.image) return categoryImages[`${product.category || "birthday"}.jpg`];

  const filename = product.image.split("/").pop();
  return categoryImages[filename] || product.image;
}

function normalizeProduct(product) {
  const category =
    typeof product.category === "object"
      ? product.category.slug
      : product.category;
  const staticMatch = staticProducts.find(
    (item) => item.name === product.name
  );

  return {
    ...product,
    id: product._id || product.id,
    category,
    collection:
      (product.collection || product.collectionType)?.toLowerCase() || "",
    details: product.details || staticMatch?.details,
    image: imageFor({ ...product, category }),
  };
}

export async function getProducts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.collection) params.set("collection", filters.collection);

  try {
    const response = await fetch(
      `${API_URL}/api/products${params.size ? `?${params}` : ""}`
    );
    if (!response.ok) throw new Error("Product API request failed.");
    const products = await response.json();
    return products.map(normalizeProduct);
  } catch (error) {
    console.warn("Using static Giftly products:", error.message);
    return staticProducts.filter((product) => {
      if (filters.category && product.category !== filters.category) return false;
      if (
        filters.collection &&
        product.collection !== filters.collection.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }
}

export async function getCategories() {
  try {
    const response = await fetch(`${API_URL}/api/categories`);
    if (!response.ok) throw new Error("Category API request failed.");
    return response.json();
  } catch (error) {
    console.warn("Using static Giftly categories:", error.message);
    return [
      { name: "Birthday", slug: "birthday" },
      { name: "Wedding", slug: "wedding" },
      { name: "Anniversary", slug: "anniversary" },
      { name: "Personalized", slug: "personalized" },
    ];
  }
}
