import { useState } from "react";
import { apiFetch } from "../api/client";
import { useNavigate, Link } from "react-router-dom";

export default function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const data = await apiFetch("/auth/login.php", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });

      setUser({ ...data.customer, role: data.role });
      nav("/");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
          {/* Left side (brand) */}
          <div className="relative hidden md:block">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600" />
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_30%_20%,white,transparent_55%)]" />
            <div className="relative flex h-full flex-col justify-between p-10 text-white">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                  <span className="text-2xl">🔐</span>
                </div>
                <h2 className="mt-6 text-3xl font-extrabold leading-tight">
                  Admin Panel
                </h2>
                <p className="mt-2 text-white/85">
                  Manage Products, Categories, Customers and Orders.
                </p>
              </div>

              <div className="text-sm text-white/80">
                Tip: Use strong passwords & don’t share credentials.
              </div>
            </div>
          </div>

          {/* Right side (form) */}
          <div className="p-8 md:p-10">
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-extrabold text-slate-900">
                Sign in
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Welcome back — login to continue.
              </p>
            </div>

            {err && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {err}
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  Username
                </label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    Password
                  </label>
                  {/* optional */}
                  <button
                    type="button"
                    className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                    onClick={() => alert("Add a forgot password flow later")}
                  >
                    Forgot?
                  </button>
                </div>

                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="Enter password"
                  required
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none
                             focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-bold text-white shadow-lg
                           hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
              >
                Login
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-700 md:text-left">
              No account?{" "}
              <Link
                to="/register"
                className="font-bold text-indigo-700 underline underline-offset-4 hover:text-indigo-900"
              >
                Register
              </Link>
            </p>

            <div className="mt-8 h-px w-full bg-slate-200" />
            <p className="mt-4 text-xs text-slate-500">
              By continuing, you agree to basic usage policies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
