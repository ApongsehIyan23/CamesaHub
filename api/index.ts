import type { Request, Response } from "express";

let app: any = null;
let initError: string | null = null;
let loading: Promise<void> | null = null;

function init() {
  if (!loading) {
    loading = import("../server/src/app")
      .then((mod) => {
        app = mod.default;
      })
      .catch((err) => {
        initError = err?.message ?? String(err);
        console.error("API init failed:", err);
      });
  }
  return loading;
}

export default async function handler(req: Request, res: Response) {
  await init();
  if (initError) {
    res.status(500).json({ error: "API failed to initialize", detail: initError });
    return;
  }
  return app(req, res);
}
