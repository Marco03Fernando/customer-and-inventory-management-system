import { Link, NavLink } from "react-router-dom";

export default function Nav({ user, onLogout }) {
  const role = user?.role || "customer";
  const isAdmin = role === "admin";

  const linkClass = ({ isActive }) =>
    `rounded-xl px-3 py-2 text-sm font-semibold transition
     ${isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        {/* Brand */}
        <Link to="/" className="mr-2 inline-flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-slate-900 text-white">
            ⚡
          </span>
          <div className="leading-tight">
           
            <div className="text-xs text-slate-500">
              {isAdmin ? "Admin access" : "Customer access"}
            </div>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="ml-2 hidden items-center gap-1 md:flex">
          <NavLink to="/" className={linkClass} end>
            Dashboard
          </NavLink>

          {isAdmin ? (
            <>
              <NavLink to="/products" className={linkClass}>
                Products
              </NavLink>
              <NavLink to="/categories" className={linkClass}>
                Categories
              </NavLink>
              <NavLink to="/customers" className={linkClass}>
                Customers
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/customers" className={linkClass}>
                Profile
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
            </>
          )}
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm text-slate-600">Hi,</span>
                <span className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-bold text-slate-900">
                  {user.name}
                </span>
                <span className="rounded-2xl bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
                  {role}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white shadow
                           hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-bold text-white shadow
                         hover:bg-slate-800 active:scale-[0.99] focus:ring-4 focus:ring-slate-900/20"
            >
              Login
            </Link>
          )}
        </div>
      </div>

      {/* Mobile links */}
      <div className="border-t border-slate-200 bg-white md:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-3">
          <NavLink to="/" className={linkClass} end>
            Dashboard
          </NavLink>

          {isAdmin ? (
            <>
              <NavLink to="/products" className={linkClass}>
                Products
              </NavLink>
              <NavLink to="/categories" className={linkClass}>
                Categories
              </NavLink>
              <NavLink to="/customers" className={linkClass}>
                Customers
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/customers" className={linkClass}>
                Profile
              </NavLink>
              <NavLink to="/orders" className={linkClass}>
                Orders
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
