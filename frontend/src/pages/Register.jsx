import { useState } from "react";
import { apiFetch } from "../api/client";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      await apiFetch("/auth/register.php", {
        method: "POST",
        body: JSON.stringify({ name, phone, username, password })
      });
      nav("/login");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "40px auto" }}>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Password" required style={{ width: "100%", padding: 10, marginBottom: 10 }} />
        {err && <p style={{ color: "red" }}>{err}</p>}
        <button style={{ width: "100%", padding: 10 }}>Create account</button>
      </form>
      <p style={{ marginTop: 10 }}>
        Already have account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
