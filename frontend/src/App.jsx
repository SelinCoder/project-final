import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuthStore } from "./stores/auth";

function Home() {
  const { user, logout } = useAuthStore();
  return (
    <div style={{ maxWidth: 720, margin: "24px auto", padding: 16 }}>
      <h2>Welcome {user ? user.username : "Parent"} 👋</h2>
      <p>This will be your Activities feed.</p>
      {user ? (
        <button onClick={logout}>Log out</button>
      ) : (
        <div style={{ display: "flex", gap: 12 }}>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </div>
      )}
    </div>
  );
}

function Nav() {
  const { user } = useAuthStore();
  return (
    <nav
      style={{
        display: "flex",
        gap: 12,
        padding: 12,
        borderBottom: "1px solid #eee",
      }}
    >
      <Link to="/">Home</Link>
      {!user && <Link to="/login">Log in</Link>}
      {!user && <Link to="/register">Register</Link>}
      {user && <span>Logged in as {user.username}</span>}
    </nav>
  );
}

export default function App() {
  const { init, token, fetchMe } = useAuthStore();

  // körs vid app-start → läs från localStorage
  useEffect(() => {
    init();
  }, []);

  // om token finns → hämta användarinfo från backend
  useEffect(() => {
    if (token) fetchMe();
  }, [token, fetchMe]);

  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
