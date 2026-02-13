require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

/* ---------------- MIDDLEWARE ---------------- */

app.use(express.json());

app.use(
  cors({
    origin: "*", // change later to your domain
    methods: ["GET", "POST"],
  })
);

/* ---------------- MONGO CONNECT ---------------- */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ Mongo Error:", err));

/* ---------------- SCHEMA ---------------- */

const TicketSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  enrollment: { type: String, required: true },

  createdAt: { type: Date, default: Date.now },
});

const Ticket = mongoose.model("Ticket", TicketSchema);

/* ---------------- ROUTES ---------------- */

app.get("/", (_, res) => {
  res.send("🎟️ Consonite backend running");
});

/* REGISTER */
app.post("/register", async (req, res) => {
  try {
    const { name, phone, email, enrollment } = req.body;

    if (!name || !phone || !email || !enrollment) {
      return res.status(400).json({
        error: "All fields required",
      });
    }

    // prevent duplicate phone
    const exists = await Ticket.findOne({ phone });
    if (exists) {
      return res.status(400).json({
        error: "Phone already registered",
      });
    }

    const user = new Ticket({
      name,
      phone,
      email,
      enrollment,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "Registered successfully",
    });
  } catch (err) {
    console.log("❌ Register error:", err);
    res.status(500).json({
      error: "Server error",
    });
  }
});

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);
