import express from "express";
import cors from "cors";
import catalogueRoutes from "./_catalogue";
import searchRoutes from "./_search";
import submissionRoutes from "./_submissions";
import authRoutes from "./_authRoutes";
import adminRoutes from "./_admin";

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
