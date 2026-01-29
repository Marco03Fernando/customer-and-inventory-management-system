import { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

export default function Customers() {
  const [role, setRole] = useState("customer");
  const [customers, setCustomers] = useState([]);

  const [id, setId] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");

  async function load() {
    const me = await apiFetch("/auth/me.php");
    setRole(me.role);

    const data = await apiFetch("/customers/index.php");
    const list = data.customers || [];
    setCustomers(list);

    // auto-fill form with first row (profile for customer, selected row for admin is via edit())
    if (me.role !== "admin" && list.length > 0) {
      const c = list[0];
      setId(c.id);
      setName(c.name || "");
      setPhone(c.phone || "");
      setUsername(c.username || "");
    }
  }

  useEffect(() => {
    load();
  }, []);

  function resetForm() {
    // for admin: clear selection
    if (role === "admin") {
      setId(null);
      setName("");
      setPhone("");
      setUsername("");
    }
  }

  function edit(c) {
    setId(c.id);
    setName(c.name || "");
    setPhone(c.phone || "");
    setUsername(c.username || "");
  }

  async function update() {
    // customer: backend ignores id and updates self
    // admin: backend uses id
    await apiFetch("/customers/index.php", {
      method: "PUT",
      body: JSON.stringify({ id, name, phone }),
    });
    resetForm();
    load();
  }

  async function del(cid) {
    await apiFetch(`/customers/index.php?id=${cid}`, { method: "DELETE" });
    load();
  }

  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">
              {isAdmin ? "Customers" : "My Profile"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isAdmin
                ? "Manage customer details (admin access)."
                : "Update your name and phone number."}
            </p>
          </div>

          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Role:</span>
            <span className="rounded-2xl bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
              {role}
            </span>
          </div>
        </div>

        {/* Form Card */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              {isAdmin ? (id ? "Edit customer" : "Select a customer") : "Profile details"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {isAdmin
                ? "Click Edit from the table to load a customer into this form."
                : "You can update only your name and phone."}
            </p>
          </div>

          <div className="grid gap-4 p-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                           focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                           focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">Username</label>
              <input
                value={username}
                disabled
                placeholder="Username"
                className="mt-2 w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-600 outline-none"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={update}
                disabled={!name}
                className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg
                           hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20
                           disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save
              </button>

              {isAdmin && (
                <button
                  onClick={resetForm}
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow
                             hover:bg-slate-50 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/10"
                >
                  Cancel
                </button>
              )}
            </div>

            {!isAdmin && (
              <p className="md:col-span-2 text-xs text-slate-500">
                Tip: Username cannot be changed from this page.
              </p>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              {isAdmin ? "Customer list" : "Account overview"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {customers.length} record(s) found.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <span className="rounded-2xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                        {c.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{c.name}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{c.phone}</td>
                    <td className="px-6 py-4">
                      <span className="rounded-2xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {c.username}
                      </span>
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

                {customers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-sm text-slate-500">
                      No customers found.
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
