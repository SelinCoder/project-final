import { useForm } from "react-hook-form";
import { useAuthStore } from "../stores/auth";
import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";

export default function Login() {
  const { login, loading, error, user } = useAuthStore();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const onSubmit = async (values) => {
    const ok = await login(values);
    if (ok) navigate("/");
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email</label>
        <input type="email" {...register("email", { required: true })} />

        <label>Password</label>
        <input type="password" {...register("password", { required: true })} />

        <button disabled={loading} type="submit" style={{ marginTop: 12 }}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <p style={{ marginTop: 16 }}>
        No account? <Link to="/register">Create one</Link>
      </p>
    </div>
  );
}
