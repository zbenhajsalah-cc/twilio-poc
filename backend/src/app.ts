import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { callRoutes } from "./routes/calls";
import { voiceRoutes } from "./routes/voice";
import { webhookRoutes } from "./webhooks/callWebhooks";
import { voiceWebhookRoutes } from "./webhooks/voiceWebhooks";
import { logger } from "./utils/logger";

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3001;

// Custom morgan token for response time
morgan.token("response-time-ms", (_req, _res) => {
  const responseTime = _res.getHeader("X-Response-Time");
  return responseTime ? responseTime.toString() : "0";
});

// Response time middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  // Override the end method to capture response time before headers are sent
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any) {
    const duration = Date.now() - startTime;
    
    // Set header only if headers haven't been sent yet
    if (!res.headersSent) {
      res.setHeader("X-Response-Time", duration);
    }
    
    // Log the request after setting headers but before sending response
    logger.logRequest(req, res.statusCode, duration);
    
    // Call the original end method and return its result
    return originalEnd.call(this, chunk, encoding);
  };

  next();
});

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan for console output during development
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Log all incoming requests
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`Incoming request`, {
    method: req.method,
    url: req.url,
    headers: req.headers,
    query: req.query,
  });
  next();
});

// Routes
app.use("/api/calls", callRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/webhooks", webhookRoutes);
app.use("/webhooks/voice", voiceWebhookRoutes);

// Health check
app.get("/health", (_req: Request, res: Response) => {
  const health = { status: "OK", timestamp: new Date().toISOString() };
  logger.info("Health check requested", health);
  res.json(health);
});

// 404 handler
app.use((req: Request, res: Response) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ error: "Route not found" });
});

// Error handling middleware
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.error("Unhandled error occurred", err, {
    method: req.method,
    url: req.url,
    body: req.body,
  });
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server started successfully`, {
    port: PORT,
    environment: process.env.NODE_ENV || "development",
    healthCheck: `http://localhost:${PORT}/health`,
  });
});
