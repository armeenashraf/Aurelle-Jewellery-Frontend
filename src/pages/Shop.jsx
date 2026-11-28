import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { errMsg } from "../api/client";
import useReveal from "../hooks/useReveal";
import ProductCard from "../components/ProductCard";
import { SITE } from "../config/site";

const PRICE_CAPS = [
  { value: "", label: "Any price" },
  { value: "50000", label: "Under Rs 50,000" },
  { value: "100000", label: "Under Rs 100,000" },
  { value: "200000", label: "Under Rs 200,000" },
  { value: "300000", label: "Under Rs 300,000" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "all";

  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const grid = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    api
      .get("/products", {
        params: { category, search: debounced || undefined, sort, maxPrice: maxPrice || undefined },
      })
      .then(({ data }) => !ignore && setProducts(data))
      .catch((e) => !ignore && setError(errMsg(e)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [category, debounced, sort, maxPrice]);

  useReveal(grid, [products]);

  const setCategory = (slug) => {
    const next = new URLSearchParams(params);
    if (slug === "all") next.delete("category");
    else next.set("category", slug);
    setParams(next);
  };

  const clearFilters = () => {
    setSearch("");
    setSort("newest");
    setMaxPrice("");
    setCategory("all");
  };

  const active = SITE.categories.find((c) => c.slug === category);

  return (
    <section className="container page">
      <header className="shop-head">
        <h1>{active ? active.label : "All jewellery"}</h1>
        <p className="muted">{active ? active.blurb : "Every piece in the collection."}</p>
      </header>

      <div className="filters">
        <div className="chips" role="group" aria-label="Category">
          {[{ slug: "all", label: "All" }, ...SITE.categories].map((c) => (
            <button
              key={c.slug}
              className={`chip ${category === c.slug ? "is-active" : ""}`}
              onClick={() => setCategory(c.slug)}
              aria-pressed={category === c.slug}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <input
            type="search"
            className="input"
            placeholder="Search diamond, emerald, hoop..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search jewellery"
          />
          <select className="input" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Price">
            {PRICE_CAPS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
            <option value="newest">Newest</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
          </select>
        </div>
      </div>

      <div ref={grid}>
        {error && <p className="notice error">We couldn't load the collection: {error}</p>}
        {loading && (
          <div className="grid">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <div key={n} className="skeleton" />
            ))}
          </div>
        )}
        {!loading && !error && products.length === 0 && (
          <div className="empty">
            <h2>No pieces match these filters</h2>
            <p className="muted">Try a different search or remove a filter.</p>
            <button className="btn btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
        <div className="grid">
          {!loading && products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </div>
    </section>
  );
}
