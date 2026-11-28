import { useEffect, useState } from "react";
import api, { errMsg } from "../api/client";
import { SITE, formatPrice } from "../config/site";

const METALS = ["gold", "rose-gold", "silver"];
const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const EMPTY = {
  name: "",
  category: SITE.categories[0].slug,
  metal: "gold",
  material: "",
  gemstone: "",
  price: "",
  stock: 1,
  featured: false,
  description: "",
  image: "",
};

export default function Admin() {
  const [tab, setTab] = useState("products");
  return (
    <section className="container page">
      <h1>Store admin</h1>
      <div className="tabs" role="tablist">
        {["products", "orders"].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? "is-active" : ""}`} onClick={() => setTab(t)}>
            {t === "products" ? "Products" : "Orders"}
          </button>
        ))}
      </div>
      {tab === "products" ? <ProductsTab /> : <OrdersTab />}
    </section>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .get("/products")
      .then(({ data }) => setProducts(data))
      .catch((e) => setMsg({ type: "error", text: errMsg(e) }));

  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const edit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      category: p.category,
      metal: p.metal,
      material: p.material || "",
      gemstone: p.gemstone || "",
      price: p.price,
      stock: p.stock,
      featured: p.featured,
      description: p.description || "",
      image: p.image || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY);
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    setMsg({ type: "", text: "Uploading image..." });
    try {
      const { data } = await api.post("/upload", fd);
      setForm((f) => ({ ...f, image: data.path }));
      setMsg({ type: "success", text: "Image uploaded. Save the product to keep it." });
    } catch (err) {
      setMsg({ type: "error", text: errMsg(err) });
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: "", text: "" });
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (editingId) await api.put(`/products/${editingId}`, payload);
      else await api.post("/products", payload);
      setMsg({ type: "success", text: editingId ? "Product updated." : "Product added." });
      reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      setMsg({ type: "success", text: "Product deleted." });
      load();
    } catch (err) {
      setMsg({ type: "error", text: errMsg(err) });
    }
  };

  return (
    <div className="admin-grid">
      <form className="form panel" onSubmit={save}>
        <h2>{editingId ? "Edit product" : "Add a product"}</h2>
        <div className="field">
          <label htmlFor="a-name">Name</label>
          <input id="a-name" className="input" value={form.name} onChange={set("name")} required />
        </div>
        <div className="row2">
          <div className="field">
            <label htmlFor="a-cat">Category</label>
            <select id="a-cat" className="input" value={form.category} onChange={set("category")}>
              {SITE.categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="a-metal">Metal colour</label>
            <select id="a-metal" className="input" value={form.metal} onChange={set("metal")}>
              {METALS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="row2">
          <div className="field">
            <label htmlFor="a-material">Material</label>
            <input id="a-material" className="input" placeholder="18k yellow gold" value={form.material} onChange={set("material")} />
          </div>
          <div className="field">
            <label htmlFor="a-stone">Gemstone</label>
            <input id="a-stone" className="input" placeholder="Diamond" value={form.gemstone} onChange={set("gemstone")} />
          </div>
        </div>
        <div className="row2">
          <div className="field">
            <label htmlFor="a-price">Price ({SITE.currency})</label>
            <input id="a-price" className="input" type="number" min="0" value={form.price} onChange={set("price")} required />
          </div>
          <div className="field">
            <label htmlFor="a-stock">Stock</label>
            <input id="a-stock" className="input" type="number" min="0" value={form.stock} onChange={set("stock")} required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="a-desc">Description</label>
          <textarea id="a-desc" className="input" rows="4" value={form.description} onChange={set("description")} />
        </div>
        <div className="field">
          <label htmlFor="a-image">Image URL, or upload a file</label>
          <input id="a-image" className="input" placeholder="https://... or leave empty for line art" value={form.image} onChange={set("image")} />
          <input type="file" accept="image/*" onChange={upload} aria-label="Upload image" />
        </div>
        <label className="check">
          <input type="checkbox" checked={form.featured} onChange={set("featured")} />
          Show on the home page as featured
        </label>
        {msg.text && <p className={`notice ${msg.type}`}>{msg.text}</p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={busy}>
            {editingId ? "Save changes" : "Add product"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>
                  {p.name}
                  <br />
                  <small className="muted">{p.category}{p.featured ? ", featured" : ""}</small>
                </td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => edit(p)}>
                    Edit
                  </button>
                  <button className="link-btn danger" onClick={() => remove(p)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan="4" className="muted">
                  No products yet. Add your first one on the left.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders")
      .then(({ data }) => setOrders(data))
      .catch((e) => setError(errMsg(e)));
  }, []);

  const changeStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      setOrders((list) => list.map((o) => (o._id === id ? { ...o, status: data.status } : o)));
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <div className="table-wrap">
      {error && <p className="notice error">{error}</p>}
      <table className="table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>
                #{o._id.slice(-6).toUpperCase()}
                <br />
                <small className="muted">{new Date(o.createdAt).toLocaleDateString(SITE.locale)}</small>
              </td>
              <td>
                {o.user?.name || o.shippingAddress.fullName}
                <br />
                <small className="muted">
                  {o.shippingAddress.phone}, {o.shippingAddress.city}
                </small>
              </td>
              <td>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</td>
              <td>{formatPrice(o.totalPrice)}</td>
              <td>
                <select
                  className="input"
                  value={o.status}
                  onChange={(e) => changeStatus(o._id, e.target.value)}
                  aria-label={`Status of order ${o._id.slice(-6)}`}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
          {orders.length === 0 && !error && (
            <tr>
              <td colSpan="5" className="muted">
                No orders yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
