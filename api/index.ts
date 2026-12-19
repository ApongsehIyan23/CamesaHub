import express from "express";
import cors from "cors";
import catalogueRoutes from "./_catalogue.js";
import searchRoutes from "./_search.js";
import submissionRoutes from "./_submissions.js";
import authRoutes from "./_authRoutes.js";
import adminRoutes from "./_admin.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", catalogueRoutes);
app.use("/api", searchRoutes);
app.use("/api", submissionRoutes);
app.use("/api", authRoutes);
app.use("/api/admin", adminRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: err.message ?? "Internal server error" });
});

export default app;
