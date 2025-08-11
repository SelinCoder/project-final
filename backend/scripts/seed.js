import mongoose from "mongoose";
import Activity from "../models/Activity.js";

const mongoUrl = process.env.MONGO_URL || "mongodb://localhost/final-project";

async function run() {
  try {
    await mongoose.connect(mongoUrl);
    console.log("✅ Connected to MongoDB for seeding");

    // Ta bort allt gammalt (så vi börjar på noll)
    await Activity.deleteMany({});

    // Lägg in exempelaktiviteter
    await Activity.insertMany([
      { name: "Fotboll", area: "Södermalm",  date: "2025-09-10", minAge: 8,  maxAge: 12 },
      { name: "Dans",    area: "Vasastan",   date: "2025-09-12", minAge: 5,  maxAge: 10 },
      { name: "Simning", area: "Kungsholmen",date: "2025-09-15", minAge: 7,  maxAge: 14 }
    ]);

    console.log("🌱 Seed complete!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err);
    process.exit(1);
  }
}

run();
