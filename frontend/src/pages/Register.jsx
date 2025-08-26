import { useForm } from "react-hook-form";
import { useAuthStore } from "../stores/auth";
import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";

export default function Register() {
  const { register: doRegister, loading, error, user } = useAuthStore();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  const onSubmit = async (values) => {
    const ok = await doRegister(values);
    if (ok) navigate("/");
  };

  return (
    <div style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>
      <h1>Sign up</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Username</label>
        <input {...register("username", { required: true })} />

        <label>Email</label>
        <input type="email" {...register("email", { required: true })} />

        <label>Password</label>
        <input type="password" {...register("password", { required: true })} />

        <button disabled={loading} type="submit" style={{ marginTop: 12 }}>
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <p style={{ marginTop: 16 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
