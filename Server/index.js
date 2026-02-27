// const errorHandler = require("./middleware/errorMiddleware");
// const adminRoutes = require("./routes/adminRoutes");
// const studentRoutes = require("./routes/studentRoutes");
// const protectedRoutes = require("./routes/protectedRoutes");
// const authRoutes = require("./routes/authRoutes");
// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// require("dotenv").config();

// const app = express();

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use("/api/auth", authRoutes);
// app.use("/api", protectedRoutes);
// app.use("/api", studentRoutes);
// app.use("/api/admin", adminRoutes);
// app.use(errorHandler);

// // MongoDB Connection
// console.log("Using URI:", process.env.MONGO_URI);
// mongoose.connect(process.env.MONGO_URI, {
//   serverSelectionTimeoutMS: 5000,
//   family: 4
// })
// .then(() => console.log("✅ MongoDB Connected"))
// .catch((err) => console.log("❌ DB Error:", err));

// // Test Route
// app.get("/", (req, res) => {
//   res.send("🚀 Campus Placement Tracker API Running");
// });

// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`🔥 Server running on port ${PORT}`);
// });

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const protectedRoutes = require("./routes/protectedRoutes");
const studentRoutes = require("./routes/studentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors({
  origin: "*", // Change to frontend URL in production
  credentials: true
}));

app.use(express.json());

// ================= ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/admin", adminRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("🚀 Campus Placement Tracker API Running");
});

// ================= ERROR HANDLER =================
// Must be AFTER all routes
app.use(errorHandler);

// ================= DATABASE CONNECTION =================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ DB Connection Error:", err.message);
    process.exit(1);
  });

// ================= SERVER START =================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🔥 Server running on port ${PORT}`);
});