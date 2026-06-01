import "./instrument";
import * as Sentry from "@sentry/node";
import express from "express";
import path from "path";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import { prisma } from "./lib/prisma";
import boss from "./lib/boss";
import { requireAdmin, requireAuth } from "./middleware/requireAuth";
import adminRouter from "./routes/admin";
import webhooksRouter from "./routes/webhooks";
import ticketsRouter from "./routes/tickets";
import { registerClassifyTicketWorker } from "./workers/classifyTicket";
import { registerAutoResolveWorker } from "./workers/autoResolveTicket";

// Startup validation
const REQUIRED_ENV = ["BETTER_AUTH_SECRET", "DATABASE_URL"] as const;
for (const key of REQUIRED_ENV) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}

const app = express();
const PORT = process.env.PORT ?? 3000;
const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";

// CORS — restrict to explicitly trusted origins
const trustedOrigins = (process.env.TRUSTED_ORIGINS ?? CLIENT_URL)
  .split(",")
  .map((o) => o.trim());

app.use(cors({ origin: trustedOrigins, credentials: true }));

if (process.env.NODE_ENV === "production") {
  const signInRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many requests, please try again later." },
  });
  app.use("/api/auth/sign-in", signInRateLimit);
}
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "connected" });
  } catch {
    res.status(503).json({ status: "ok", db: "disconnected" });
  }
});

app.use("/api/admin", requireAdmin, adminRouter);
app.use("/api/webhooks", webhooksRouter);
app.use("/api/tickets", requireAuth, ticketsRouter);

app.get("/debug-sentry", () => {
  throw new Error("Sentry is configured correctly!");
});

if (process.env.NODE_ENV === "production") {
  const distPath = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(distPath));
  app.use((_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

Sentry.setupExpressErrorHandler(app);

await boss.start();
await registerClassifyTicketWorker();
await registerAutoResolveWorker();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
