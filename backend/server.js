const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const session = require("express-session");
const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");

// Load environment variables
dotenv.config();

// Import route files
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reportRoutes = require("./routes/reportRoutes");
const workerRoutes = require("./routes/workerRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Global Middleware
app.use(cors({
  origin: "http://localhost:5173", // React frontend
  credentials: true
}));
app.use(express.json());

// Session middleware (required for Passport)
app.use(session({
  secret: process.env.SESSION_SECRET || "some_secret_key",
  resave: false,
  saveUninitialized: true
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Passport Serialize/Deserialize
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/auth/google/callback"
}, (accessToken, refreshToken, profile, done) => {
  // Allow only certain admin emails
  const allowedAdmins = ["admin@example.com"]; // Replace with your admin emails
  const email = profile.emails[0].value;

  if (!allowedAdmins.includes(email)) {
    return done(null, false, { message: "Not authorized" });
  }

  // You can also save admin in DB here
  const user = {
    googleId: profile.id,
    name: profile.displayName,
    email: email,
    role: "admin"
  };

  return done(null, user);
}));

// Google Auth Routes
app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get("/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login/admin" }),
  (req, res) => {
    // Redirect to Admin dashboard after login
    res.redirect("http://localhost:5173/admin/dashboard");
  }
);

app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

// API Route Mappings
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/worker", workerRoutes);
app.use("/api/tasks", taskRoutes);

// Health Check
app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// List endpoints
const listEndpoints = require("express-list-endpoints");
console.log(listEndpoints(app));

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
