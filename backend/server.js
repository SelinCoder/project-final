import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import activitiesRoute from "./routes/activities.js";
import authRoute from "./routes/auth.js";

const mongoUrl = process.env.MONGO_URL || "mongodb://localhost/final-project";

// Gör Mongoose lite mer förlåtande vid queries
mongoose.set("strictQuery", true);

// Koppla upp mot MongoDB och starta servern först när det funkar
mongoose
  .connect(mongoUrl)
  .then(() => {
    console.log("✅ MongoDB connected");

    const port = process.env.PORT || 8080;
    const app = express();

    app.use(cors());
    app.use(express.json());

    app.get("/", (req, res) => {
      res.send("Hello Technigo!");
    });

    app.use("/api/auth", authRoute);  
    app.use("/api/activities", activitiesRoute);

    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1); // Avsluta om vi inte kan ansluta till databasen
  });
