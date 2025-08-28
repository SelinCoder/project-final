import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api";

export default function CreateActivity() {
  const { register, handleSubmit } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      // date är string här (ex. "2025-09-01T10:00")
      await apiPost("/api/activities", {
        name: values.name,
        area: values.area,
        date: values.date, // string
        minAge: Number(values.minAge),
        maxAge: Number(values.maxAge),
      });
      navigate("/");
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "24px auto", padding: 16 }}>
      <h2>Create Activity</h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: "grid", gap: 8 }}
      >
        <label>Name</label>
        <input {...register("name", { required: true })} />

        <label>Area</label>
        <input {...register("area", { required: true })} />

        <label>Date & time</label>
        <input
          type="datetime-local"
          {...register("date", { required: true })}
        />

        <label>Min age</label>
        <input type="number" {...register("minAge", { required: true })} />

        <label>Max age</label>
        <input type="number" {...register("maxAge", { required: true })} />

        <button type="submit" style={{ marginTop: 12 }}>
          Create
        </button>
      </form>
    </div>
  );
}
