import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route for Proxying n8n Webhook Calls (avoids CORS issues on custom domains)
  app.post("/api/webhook-proxy", async (req, res) => {
    const { url, method = "POST", headers = {}, payload } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        ok: false,
        error: "Invalid or missing 'url' parameter",
      });
    }

    const startTime = Date.now();

    try {
      const fetchOptions: RequestInit = {
        method: method.toUpperCase(),
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "SoftwareWorkflowStepper/1.0",
          ...headers,
        },
      };

      if (method.toUpperCase() !== "GET" && method.toUpperCase() !== "HEAD" && payload !== undefined) {
        fetchOptions.body = typeof payload === "string" ? payload : JSON.stringify(payload);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
      fetchOptions.signal = controller.signal;

      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      const durationMs = Date.now() - startTime;
      const responseText = await response.text();

      let parsedData: any;
      try {
        parsedData = JSON.parse(responseText);
      } catch {
        parsedData = responseText;
      }

      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((val, key) => {
        responseHeaders[key] = val;
      });

      return res.json({
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        durationMs,
        headers: responseHeaders,
        data: parsedData,
        rawText: responseText,
      });
    } catch (err: any) {
      const durationMs = Date.now() - startTime;
      return res.status(500).json({
        ok: false,
        status: 500,
        statusText: "Proxy Fetch Error",
        durationMs,
        error: err?.message || "Failed to trigger webhook",
      });
    }
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Workflow Stepper] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
