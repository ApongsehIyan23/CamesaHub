import express from "express";
import cors from "cors";
import catalogueRoutes from "./routes/catalogue";
import searchRoutes from "./routes/search";
import submissionRoutes from "./routes/submissions";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";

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
