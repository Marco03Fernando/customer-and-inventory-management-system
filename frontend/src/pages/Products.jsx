import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

export default function Products() {
  const [role, setRole] = useState("customer");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [id, setId] = useState(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setError("");
    setSuccess("");

    const me = await apiFetch("/auth/me.php");
    setRole(me.role);

    const p = await apiFetch("/products/index.php");
    const c = await apiFetch("/categories/index.php");

    setProducts(p.products || []);
    setCategories(c.categories || []);
  }

  useEffect(() => {
    load();
  }, []);

  function reset() {
    setId(null);
    setName("");
    setPrice("");
    setQuantity("");
    setCategoryId("");
  }

  const isAdmin = role === "admin";

  async function create() {
    setError("");
    setSuccess("");
    try {
      await apiFetch("/products/index.php", {
        method: "POST",
        body: JSON.stringify({
          name,
          price: Number(price),
          quantity: Number(quantity || 0),
          category_id: Number(categoryId),
        }),
      });
      reset();
      setSuccess("Product created");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  function edit(p) {
    setError("");
    setSuccess("");
    setId(p.id);
    setName(p.name);
    setPrice(String(p.price));
    setQuantity(String(p.quantity));
    setCategoryId(String(p.category_id));
  }

  async function update() {
    setError("");
    setSuccess("");
    try {
      await apiFetch("/products/index.php", {
        method: "PUT",
        body: JSON.stringify({
          id,
          name,
          price: Number(price),
          quantity: Number(quantity || 0),
          category_id: Number(categoryId),
        }),
      });
      reset();
      setSuccess("Product updated");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function del(pid) {
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/products/index.php?id=${pid}`, { method: "DELETE" });
      setSuccess("Product deleted");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">Products</h2>
            <p className="mt-1 text-sm text-slate-600">
              View products and manage inventory.
            </p>
          </div>

          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Role:</span>
            <span className="rounded-2xl bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
              {role}
            </span>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <b>Error:</b> {error}
          </div>
        )}
        {success && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}

        {/* ADMIN ONLY FORM */}
        {isAdmin ? (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {id ? "Edit product" : "Add new product"}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Fill the details below and {id ? "update" : "create"} the product.
              </p>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">
                  Product name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product name"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Price
                </label>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Price"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Quantity
                </label>
                <input
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Quantity"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">
                  Category
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {!id ? (
                <div className="md:col-span-2">
                  <button
                    onClick={create}
                    className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg
                               hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
                  >
                    Add Product
                  </button>
                </div>
              ) : (
                <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={update}
                    className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg
                               hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
                  >
                    Update Product
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow
                               hover:bg-slate-50 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/10"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-700 shadow">
            <span className="font-semibold">Notice:</span> You are logged in as a
            customer. Only admins can manage products.
          </div>
        )}

        {/* Table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Product list
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {products.length} item(s) found.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Qty</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{p.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-2xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {p.category_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {p.price}
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-2xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                        {p.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {isAdmin ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => edit(p)}
                            className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow
                                       hover:bg-slate-50 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/10"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => del(p.id)}
                            className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow
                                       hover:bg-red-500 active:scale-[0.99] focus:ring-4 focus:ring-red-600/20"
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-10 text-center text-sm text-slate-500"
                    >
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        
      </div>
    </div>
  );
}
