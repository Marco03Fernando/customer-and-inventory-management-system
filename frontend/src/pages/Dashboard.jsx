export default function Dashboard({ user }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f6f7fb",
        padding: 24,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 720,
          background: "#fff",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          border: "1px solid #eee",
        }}
      >
        <h2 style={{ margin: 0, fontSize: 28, letterSpacing: 0.2 }}>
          Dashboard
        </h2>

        <p style={{ marginTop: 10, marginBottom: 18, color: "#555" }}>
          Logged in as:{" "}
          <span style={{ fontWeight: 600, color: "#111" }}>
            {user?.name || "User"}
          </span>
        </p>

        <div
          style={{
            padding: 14,
            borderRadius: 10,
            background: "#f2f6ff",
            border: "1px solid #dfe8ff",
            color: "#1b3a8a",
          }}
        >
          Now you can manage <b>Products</b>, <b>Categories</b>, <b>Customers</b>{" "}
          and create <b>Orders</b>.
        </div>
      </div>
    </div>
  );
}
