import mongoose from "mongoose";

// Mall för hur en aktivitet ska se ut
const ActivitySchema = new mongoose.Schema({
  name:   { type: String, required: true }, // Namn på aktiviteten
  area:   { type: String, required: true }, // Område/stadsdel
  date:   { type: String, required: true }, // Datum i textformat
  minAge: { type: Number, required: true }, // Minimiålder
  maxAge: { type: Number, required: true }  // Maxålder
}, { timestamps: true });

// Skapa en modell baserad på mallen
const Activity = mongoose.model("Activity", ActivitySchema);

export default Activity;
