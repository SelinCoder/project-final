import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },    // rubrik
    description: { type: String, default: "" },       // valfri beskrivning
    date:        { type: Date, required: true },      // riktig Date -> lätt att sortera/filtera
    location:    { type: String, required: true },    // t.ex. område/plats
    minAge:      { type: Number, required: true },
    maxAge:      { type: Number, required: true },

    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    participants:{ type: [ { type: mongoose.Schema.Types.ObjectId, ref: "User" } ], default: [] },
  },
  { timestamps: true }
);

// (frivilligt men bra): index för bättre filter/sök
activitySchema.index({ date: 1 });
activitySchema.index({ location: 1 });

export default mongoose.model("Activity", activitySchema);
