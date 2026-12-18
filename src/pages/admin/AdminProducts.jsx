import { useEffect, useState } from "react";
import { useAdminAuth } from "../../admin/useAdminAuth.js";
import "../../styles/admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const empty = { name: "", description: "", price: "", image: "", category: "", collectionType: "Affordable", stock: "0", active: true };

function AdminProducts() {
  const { token } = useAdminAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [productResponse, categoryResponse] = await Promise.all([
        fetch(`${API_URL}/api/products?includeInactive=true`),
        fetch(`${API_URL}/api/categories?includeInactive=true`),
      ]);
      if (!productResponse.ok || !categoryResponse.ok) throw new Error("Unable to load catalogue.");
      setProducts(await productResponse.json());
      setCategories(await categoryResponse.json());
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { Promise.resolve().then(load); }, []);

  function edit(product) {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      image: product.image || "",
      category: typeof product.category === "object" ? product.category._id : product.category,
      collectionType: product.collectionType || product.collection || "Affordable",
      stock: String(product.stock ?? 0),
      active: product.active !== false,
    });
  }

  async function submit(event) {
    event.preventDefault();
    setStatus("");
    try {
      const response = await fetch(`${API_URL}/api/products${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.errors?.join(" ") || data.message || "Unable to save product.");
      setStatus(editingId ? "Product updated." : "Product created.");
      setEditingId(null);
      setForm(empty);
      await load();
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this product?")) return;
    const response = await fetch(`${API_URL}/api/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) { setStatus(data.message || "Unable to delete product."); return; }
    setStatus("Product deleted.");
    await load();
  }

  return (
    <section className="admin-content">
      <h1>Product Management</h1>
      {status && <div className="admin-alert">{status}</div>}
      <form className="admin-crud-form" onSubmit={submit}>
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="number" min="0" step="0.01" placeholder="Price (BDT)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <input required type="number" min="0" step="1" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="">Select category</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <select value={form.collectionType} onChange={(e) => setForm({ ...form, collectionType: e.target.value })}>
          <option>Affordable</option><option>Premium</option>
        </select>
        <input placeholder="Image filename or URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit">{editingId ? "Update product" : "Add product"}</button>
        {editingId && <button type="button" className="admin-secondary" onClick={() => { setEditingId(null); setForm(empty); }}>Cancel</button>}
      </form>
      {loading ? <p>Loading products...</p> : products.length === 0 ? <p>No products found.</p> : (
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Name</th><th>Price</th><th>Category</th><th>Collection</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>{products.map((product) => (
            <tr key={product._id}>
              <td>{product.name}</td><td>৳ {product.price}</td>
              <td>{typeof product.category === "object" ? product.category.name : "-"}</td>
              <td>{product.collectionType || product.collection}</td><td>{product.stock}</td>
              <td><button type="button" onClick={() => edit(product)}>Edit</button>{" "}
                <button type="button" className="admin-danger" onClick={() => remove(product._id)}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </section>
  );
}

export default AdminProducts;
