import express from "express";
import cors from "cors";
import catalogueRoutes from "./routes/catalogue.js";
import searchRoutes from "./routes/search.js";
import submissionRoutes from "./routes/submissions.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", catalogueRoutes);
app.use("/api", searchRoutes);
app.use("/api", submissionRoutes);
app.use("/api", authRoutes);
app.use("/api/admin", adminRoutes);

export default app;
