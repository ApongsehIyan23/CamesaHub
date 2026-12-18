import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import catalogueRoutes from "./routes/catalogue.js";
import searchRoutes from "./routes/search.js";
import submissionRoutes from "./routes/submissions.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");

app.use(cors());
app.use(express.json());

// Public catalogue & file routes
app.use("/api", catalogueRoutes);

// Search
app.use("/api", searchRoutes);

// Submissions (senior)
app.use("/api", submissionRoutes);

// Auth
app.use("/api", authRoutes);

// Admin (all routes require admin token)
app.use("/api/admin", adminRoutes);

app.listen(PORT, () => {
  console.log(`CAMESA API running on http://localhost:${PORT}`);
});
