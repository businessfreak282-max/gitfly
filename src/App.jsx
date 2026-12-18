
import { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import Affordable from "./pages/Affordable.jsx";
import Premium from "./pages/Premium.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Cart from "./pages/Cart.jsx";
import { AdminAuthProvider } from "./admin/AdminAuthContext.jsx";
import ProtectedAdminRoute from "./admin/ProtectedAdminRoute.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminOverview from "./pages/admin/AdminOverview.jsx";
import AdminProfile from "./pages/admin/AdminProfile.jsx";
import AdminProducts from "./pages/admin/AdminProducts.jsx";
import AdminCategories from "./pages/admin/AdminCategories.jsx";
import AdminOrders from "./pages/admin/AdminOrders.jsx";
import { CustomerAuthProvider } from "./customer/CustomerAuthContext.jsx";
import ProtectedCustomerRoute from "./customer/ProtectedCustomerRoute.jsx";
import CustomerLogin from "./pages/customer/CustomerLogin.jsx";
import CustomerRegister from "./pages/customer/CustomerRegister.jsx";
import CustomerProfile from "./pages/customer/CustomerProfile.jsx";
import CustomerOrders from "./pages/customer/CustomerOrders.jsx";
import CustomerDashboard from "./pages/customer/CustomerDashboard.jsx";
import CustomerOrderDetails from "./pages/customer/CustomerOrderDetails.jsx";
import CustomerNotifications from "./pages/customer/CustomerNotifications.jsx";

function App() {
  return (
    <CustomerAuthProvider>
      <AdminAuthProvider>
        <AppRoutes />
      </AdminAuthProvider>
    </CustomerAuthProvider>
  );
}

function AppRoutes() {
  const location = useLocation();
  const [cartItems, setCartItems] = useState([]);

  // Add product to cart
  function addToCart(product) {
    if (product.active === false) return;
    setCartItems((prevItems) => {
      const existing = prevItems.find(
        (item) => item.id === product.id
      );

      if (existing) {
        if (typeof product.stock === "number" && existing.quantity >= product.stock) return prevItems;
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevItems, { ...product, quantity: 1 }];
    });
  }

  function updateCartQuantity(productId, change) {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity:
                  change > 0 && typeof item.stock === "number"
                    ? Math.min(item.quantity + change, item.stock)
                    : item.quantity + change,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId) {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== productId)
    );
  }

  function clearCart() {
    setCartItems([]);
  }

  // Calculate cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (location.pathname.startsWith("/admin")) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedAdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<AdminOverview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
        </Route>
      </Routes>
    );
  }

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main>
        <Routes>
          <Route
            path="/"
            element={<Home addToCart={addToCart} />}
          />

          <Route
            path="/shop"
            element={<Shop addToCart={addToCart} />}
          />

          <Route
            path="/shop/:category"
            element={<Shop addToCart={addToCart} />}
          />

          <Route
            path="/affordable"
            element={<Affordable addToCart={addToCart} />}
          />

          <Route
            path="/premium"
            element={<Premium addToCart={addToCart} />}
          />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                updateCartQuantity={updateCartQuantity}
                removeFromCart={removeFromCart}
                clearCart={clearCart}
              />
            }
          />

          <Route path="/account/login" element={<CustomerLogin />} />
          <Route path="/account/register" element={<CustomerRegister />} />
          <Route element={<ProtectedCustomerRoute />}>
            <Route path="/account/dashboard" element={<CustomerDashboard />} />
            <Route path="/account/profile" element={<CustomerProfile />} />
            <Route path="/account/orders" element={<CustomerOrders />} />
            <Route path="/account/orders/:id" element={<CustomerOrderDetails />} />
            <Route path="/account/notifications" element={<CustomerNotifications />} />
          </Route>

          <Route
            path="*"
            element={<h2>404 - Page Not Found</h2>}
          />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;
