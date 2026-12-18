import type { Request, Response } from "express";

let handler: any;
let initError: string | null = null;

try {
  const { default: app } = await import("../server/src/app");
  handler = app;
} catch (err: any) {
  initError = err?.message ?? String(err);
  console.error("API init failed:", err);
}

export default function (req: Request, res: Response) {
  if (initError) {
    res.status(500).json({ error: "API failed to initialize", detail: initError });
    return;
  }
  return handler(req, res);
}
