import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/client";

export default function Orders() {
  const [role, setRole] = useState("customer");

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);

  const [items, setItems] = useState([]); // { product_id, qty }
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    setError("");
    setSuccess("");

    const me = await apiFetch("/auth/me.php");
    setRole(me.role);

    const o = await apiFetch("/orders/index.php");
    setOrders(o.orders || []);

    const p = await apiFetch("/products/index.php");
    setProducts(p.products || []);

    if (me.role === "admin") {
      const c = await apiFetch("/customers/index.php");
      setCustomers(c.customers || []);
    } else {
      setCustomers([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const isAdmin = role === "admin";

  const productMap = useMemo(() => {
    const m = new Map();
    for (const p of products) m.set(Number(p.id), p);
    return m;
  }, [products]);

  const itemRows = useMemo(() => {
    return items.map((it) => {
      const p = productMap.get(Number(it.product_id));
      const unit = p ? Number(p.price) : 0;
      const subtotal = unit * Number(it.qty);
      return {
        ...it,
        name: p?.name || `Product #${it.product_id}`,
        stock: p ? Number(p.quantity) : 0,
        unit_price: unit,
        subtotal,
      };
    });
  }, [items, productMap]);

  const estimatedTotal = useMemo(() => {
    return itemRows.reduce((sum, r) => sum + r.subtotal, 0);
  }, [itemRows]);

  function addItem() {
    setError("");
    setSuccess("");

    const pid = Number(productId);
    const q = Number(qty);

    if (!pid) return setError("Please select a product.");
    if (!Number.isFinite(q) || q <= 0)
      return setError("Quantity must be greater than 0.");

    const p = productMap.get(pid);
    if (!p) return setError("Selected product not found.");
    const stock = Number(p.quantity);

    const existing = items.find((x) => Number(x.product_id) === pid);
    const newQty = (existing ? Number(existing.qty) : 0) + q;

    if (newQty > stock) {
      return setError(
        `Not enough stock for "${p.name}". Available: ${stock}, requested: ${newQty}.`
      );
    }

    setItems((prev) => {
      if (existing) {
        return prev.map((x) =>
          Number(x.product_id) === pid ? { ...x, qty: newQty } : x
        );
      }
      return [...prev, { product_id: pid, qty: q }];
    });

    setProductId("");
    setQty(1);
  }

  function removeItem(pid) {
    setItems((prev) => prev.filter((x) => Number(x.product_id) !== Number(pid)));
  }

  async function createOrder() {
    setError("");
    setSuccess("");

    if (!isAdmin) return setError("Only admins can create orders.");
    if (!customerId) return setError("Please select a customer.");
    if (items.length === 0) return setError("Please add at least one item.");

    for (const it of items) {
      const p = productMap.get(Number(it.product_id));
      if (!p) return setError(`Product not found: ${it.product_id}`);
      const stock = Number(p.quantity);
      if (Number(it.qty) > stock) {
        return setError(
          `Not enough stock for "${p.name}". Available: ${stock}, requested: ${it.qty}.`
        );
      }
    }

    try {
      const res = await apiFetch("/orders/index.php", {
        method: "POST",
        body: JSON.stringify({
          customer_id: Number(customerId),
          items,
        }),
      });

      setItems([]);
      setCustomerId("");
      setSuccess(res.message || "Order created successfully.");
      await load();
    } catch (e) {
      setError(e.message || "Order creation failed.");
    }
  }

  // CUSTOMER CONFIRM
  async function confirmOrder(orderId) {
    setError("");
    setSuccess("");

    const yes = window.confirm("Confirm this order?");
    if (!yes) return;

    try {
      const res = await apiFetch("/orders/index.php", {
        method: "PUT",
        body: JSON.stringify({ id: Number(orderId), action: "confirm" }),
      });

      setSuccess(res.message || "Order confirmed");
      await load();
    } catch (e) {
      setError(e.message || "Confirm failed");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">
              {isAdmin ? "Orders (Admin)" : "My Orders"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isAdmin
                ? "Create orders and manage order status."
                : "View your orders and confirm pending ones."}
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

        {/* ADMIN CREATE ORDER FORM ONLY */}
        {isAdmin && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                Create Order
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Select customer, add items, and create the order.
              </p>
            </div>

            <div className="grid gap-4 p-6">
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                           focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (ID: {c.id})
                  </option>
                ))}
              </select>

              <div className="grid gap-3 sm:grid-cols-[1fr_110px_120px] sm:items-end">
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — Rs {p.price} (stock: {p.quantity})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) =>
                    setQty(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  placeholder="Qty"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />

                <button
                  onClick={addItem}
                  className="h-[50px] rounded-2xl bg-slate-900 px-4 text-sm font-bold text-white shadow-lg
                             hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
                >
                  Add
                </button>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <b className="text-slate-900">Items</b>
                {itemRows.length === 0 ? (
                  <div className="mt-3 text-sm text-slate-500">
                    No items added yet.
                  </div>
                ) : (
                  <>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                          <tr>
                            <th className="px-4 py-3 text-left">Product</th>
                            <th className="px-4 py-3 text-center">Qty</th>
                            <th className="px-4 py-3 text-right">Unit Price</th>
                            <th className="px-4 py-3 text-right">Subtotal</th>
                            <th className="px-4 py-3 text-center">Stock</th>
                            <th className="px-4 py-3 text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {itemRows.map((r) => (
                            <tr key={r.product_id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-semibold text-slate-900">
                                {r.name}
                              </td>
                              <td className="px-4 py-3 text-center">{r.qty}</td>
                              <td className="px-4 py-3 text-right">
                                {r.unit_price}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-slate-900">
                                {r.subtotal}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className="rounded-2xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                                  {r.stock}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  onClick={() => removeItem(r.product_id)}
                                  className="rounded-2xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow
                                             hover:bg-red-500 active:scale-[0.99] focus:ring-4 focus:ring-red-600/20"
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                        <b className="text-slate-700">Estimated Total:</b>
                        <b className="text-slate-900">{estimatedTotal}</b>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                onClick={createOrder}
                disabled={!customerId || items.length === 0}
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-lg
                           hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20
                           disabled:cursor-not-allowed disabled:opacity-50"
              >
                Create Order
              </button>
            </div>
          </div>
        )}

        {/* ORDER LIST */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              {isAdmin ? "All Orders" : "My Orders"}
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-6 py-10 text-center text-sm text-slate-500"
                    >
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => {
                    const status =
                      String(o.status ?? "").trim().toLowerCase() || "pending";
                    const pending = status === "pending";
                    const confirmed = status === "confirmed";

                    return (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <span className="rounded-2xl border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                            {o.id}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {o.customer_name}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`rounded-2xl px-3 py-1 text-xs font-bold ring-1 ${
                              confirmed
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                : pending
                                ? "bg-amber-50 text-amber-700 ring-amber-200"
                                : "bg-slate-100 text-slate-700 ring-slate-200"
                            }`}
                          >
                            {confirmed
                              ? "Confirmed"
                              : pending
                              ? "Pending"
                              : o.status || "Pending"}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {o.total}
                        </td>
                        <td className="px-6 py-4 text-slate-700">
                          {o.order_date}
                        </td>

                        <td className="px-6 py-4">
                          {!isAdmin && pending ? (
                            <button
                              onClick={() => confirmOrder(o.id)}
                              className="rounded-2xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow
                                         hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
                            >
                              Confirm
                            </button>
                          ) : confirmed ? (
                            <span className="text-sm font-semibold text-emerald-700">
                              ✅ Confirmed
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Tip: Admins create orders; customers confirm pending orders.
        </p>
      </div>
    </div>
  );
}
