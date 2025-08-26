import mongoose from "mongoose";

// Här bestämmer vi hur en användare ser ut
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,   // Ingen annan kan ha samma username
  },
  email: {
    type: String,
    required: true,
    unique: true,   // Ingen annan kan ha samma email
  },
  password: {
    type: String,
    required: true,
  },
  profileImage: {
    type: String,   // Vi sparar bara en URL till bilden
    default: "",
  },
}, { timestamps: true }); // timestamps = sparar createdAt och updatedAt

// Skapa modellen
const User = mongoose.model("User", userSchema);

export default User;
