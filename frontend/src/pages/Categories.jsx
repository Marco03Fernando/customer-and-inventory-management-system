import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

export default function Categories() {
  const [role, setRole] = useState("customer");
  const [categories, setCategories] = useState([]);

  const [id, setId] = useState(null);
  const [name, setName] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setError("");
    setSuccess("");

    const me = await apiFetch("/auth/me.php");
    setRole(me.role);

    const data = await apiFetch("/categories/index.php");
    setCategories(data.categories || []);
  }

  useEffect(() => {
    load();
  }, []);

  const isAdmin = role === "admin";

  function reset() {
    setId(null);
    setName("");
  }

  function edit(c) {
    setId(c.id);
    setName(c.name);
    setError("");
    setSuccess("");
  }

  async function create() {
    setError("");
    setSuccess("");
    try {
      await apiFetch("/categories/index.php", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      reset();
      setSuccess("Category created");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function update() {
    setError("");
    setSuccess("");
    try {
      await apiFetch("/categories/index.php", {
        method: "PUT",
        body: JSON.stringify({ id, name }),
      });
      reset();
      setSuccess("Category updated");
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function del(cid) {
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/categories/index.php?id=${cid}`, { method: "DELETE" });
      setSuccess("Category deleted");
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
            <h2 className="text-3xl font-extrabold text-slate-900">Categories</h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage product categories (admins only).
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
                {id ? "Edit category" : "Add new category"}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Enter a category name and {id ? "update" : "create"} it.
              </p>
            </div>

            <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="text-sm font-semibold text-slate-700">
                  Category name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Category name"
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              {!id ? (
                <button
                  onClick={create}
                  disabled={!name.trim()}
                  className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg
                             hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20
                             disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add
                </button>
              ) : (
                <div className="flex w-full gap-3 sm:w-auto">
                  <button
                    onClick={update}
                    disabled={!name.trim()}
                    className="flex-1 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-lg
                               hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20
                               disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Update
                  </button>
                  <button
                    onClick={reset}
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow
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
            customer. Only admins can manage categories.
          </div>
        )}

        {/* Table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Category list
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {categories.length} item(s) found.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <span className="rounded-2xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                        {c.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{c.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      {isAdmin ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => edit(c)}
                            className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow
                                       hover:bg-slate-50 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/10"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => del(c.id)}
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

                {categories.length === 0 && (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-6 py-10 text-center text-sm text-slate-500"
                    >
                      No categories found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Tip: If actions don’t work, check your backend API and session login.
        </p>
      </div>
    </div>
  );
}
