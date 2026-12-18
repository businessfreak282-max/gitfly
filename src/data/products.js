// ALL YOUR PRODUCTS LIVE HERE.
// To add a product, copy one block { ... }, paste it below, and change the values.
// Every product needs a different id.
//
// category:   "birthday" | "wedding" | "anniversary" | "personalized"
// collection: "affordable" | "premium"
// image:      imported from the existing category image assets.

import birthdayImage from "../assets/birthday.jpg";
import weddingImage from "../assets/wedding.jpg";
import anniversaryImage from "../assets/anniversary.jpg";
import personalizedImage from "../assets/personalized.jpg";

const products = [
  // ---------- AFFORDABLE ----------
  {
    id: 1,
    name: "Birthday Surprise Box",
    price: 850,
    description: "A cheerful box of treats and small gifts.",
    details: "Includes a greeting card, chocolates and a keepsake.",
    image: birthdayImage,
    category: "birthday",
    collection: "affordable",
  },
  {
    id: 2,
    name: "Sweet Wishes Hamper",
    price: 1200,
    description: "Sweet snacks wrapped in a pretty basket.",
    details: "Perfect for friends and family. Wrapped in pink paper.",
    image: birthdayImage,
    category: "birthday",
    collection: "affordable",
  },
  {
    id: 3,
    name: "Couple Mug Set",
    price: 950,
    description: "Two matching mugs for a lovely pair.",
    details: "Ceramic mugs in a gift box.",
    image: anniversaryImage,
    category: "anniversary",
    collection: "affordable",
  },
  {
    id: 4,
    name: "Rose Gift Card Set",
    price: 450,
    description: "Handmade card with a small rose keepsake.",
    details: "A thoughtful little gift for any special moment.",
    image: anniversaryImage,
    category: "anniversary",
    collection: "affordable",
  },
  {
    id: 5,
    name: "Custom Name Keychain",
    price: 350,
    description: "A keychain made with any name you choose.",
    details: "Tell us the name after you order.",
    image: personalizedImage,
    category: "personalized",
    collection: "affordable",
  },
  {
    id: 6,
    name: "Wedding Wishes Jar",
    price: 750,
    description: "A jar filled with sweet wedding wishes.",
    details: "Decorated with ribbon and a handwritten tag.",
    image: weddingImage,
    category: "wedding",
    collection: "affordable",
  },

  // ---------- PREMIUM ----------
  {
    id: 7,
    name: "Luxury Birthday Collection",
    price: 3500,
    description: "A premium set in an elegant gift box.",
    details: "Premium packaging with a personal message card.",
    image: birthdayImage,
    category: "birthday",
    collection: "premium",
  },
  {
    id: 8,
    name: "Royal Wedding Gift Set",
    price: 5500,
    description: "A luxurious set made for the newlyweds.",
    details: "Beautifully packed with satin ribbon.",
    image: weddingImage,
    category: "wedding",
    collection: "premium",
  },
  {
    id: 9,
    name: "Golden Wedding Hamper",
    price: 4800,
    description: "Gold-themed hamper with premium items.",
    details: "A grand gift for the big day.",
    image: weddingImage,
    category: "wedding",
    collection: "premium",
  },
  {
    id: 10,
    name: "Anniversary Memory Box",
    price: 4200,
    description: "A keepsake box to hold your best memories.",
    details: "Includes a custom photo frame.",
    image: anniversaryImage,
    category: "anniversary",
    collection: "premium",
  },
  {
    id: 11,
    name: "Personalized Photo Frame",
    price: 2800,
    description: "A wooden frame with your photo and message.",
    details: "Send us your photo and text after ordering.",
    image: personalizedImage,
    category: "personalized",
    collection: "premium",
  },
  {
    id: 12,
    name: "Custom Engraved Gift Box",
    price: 3900,
    description: "A premium box engraved with a name or date.",
    details: "Fully customized to your request.",
    image: personalizedImage,
    category: "personalized",
    collection: "premium",
  },
];

export default products;