import { useEffect, useState } from "react";
import { useAdminAuth } from "../../admin/useAdminAuth.js";
import "../../styles/admin.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const empty = { name: "", slug: "", description: "", image: "", active: true };

function AdminCategories() {
  const { token } = useAdminAuth();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/categories?includeInactive=true`);
      if (!response.ok) throw new Error("Unable to load categories.");
      setCategories(await response.json());
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { Promise.resolve().then(load); }, []);

  function edit(category) {
    setEditingId(category._id);
    setForm({
      name: category.name || "", slug: category.slug || "",
      description: category.description || "", image: category.image || "",
      active: category.active !== false,
    });
  }

  async function submit(event) {
    event.preventDefault();
    setStatus("");
    try {
      const response = await fetch(`${API_URL}/api/categories${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.errors?.join(" ") || data.message || "Unable to save category.");
      setStatus(editingId ? "Category updated." : "Category created.");
      setEditingId(null);
      setForm(empty);
      await load();
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this category? Categories assigned to products cannot be deleted.")) return;
    const response = await fetch(`${API_URL}/api/categories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json();
    if (!response.ok) { setStatus(data.message || "Unable to delete category."); return; }
    setStatus("Category deleted.");
    await load();
  }

  return (
    <section className="admin-content">
      <h1>Category Management</h1>
      {status && <div className="admin-alert">{status}</div>}
      <form className="admin-crud-form" onSubmit={submit}>
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Slug (optional)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <input placeholder="Image filename or URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit">{editingId ? "Update category" : "Add category"}</button>
        {editingId && <button type="button" className="admin-secondary" onClick={() => { setEditingId(null); setForm(empty); }}>Cancel</button>}
      </form>
      {loading ? <p>Loading categories...</p> : categories.length === 0 ? <p>No categories found.</p> : (
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>Name</th><th>Slug</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>{categories.map((category) => (
            <tr key={category._id}><td>{category.name}</td><td>{category.slug}</td><td>{category.description || "-"}</td>
              <td><button type="button" onClick={() => edit(category)}>Edit</button>{" "}
                <button type="button" className="admin-danger" onClick={() => remove(category._id)}>Delete</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </section>
  );
}

export default AdminCategories;
