import "dotenv/config";
import express from "express";
import { exec } from "child_process";
import { testSheetsConnection, isSheetsConfigured } from "./sheets/client";

const app = express();
const PORT = process.env.PORT || 3000;

// Health check endpoint for Railway
app.get("/health", (req, res) => {
  const health = {
    status: "ok",
    service: "unity-whatsapp-bot",
    timestamp: new Date().toISOString(),
    sheets: isSheetsConfigured() ? "configured" : "not_configured",
  };

  res.json(health);
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Health check server running on port ${PORT}`);
});

// Initialize application
async function initialize() {
  console.log("🚀 Unity Systems WhatsApp Bot starting...");
  console.log("📅 Date:", new Date().toISOString());

  // Check Google Sheets configuration
  if (isSheetsConfigured()) {
    console.log("✅ Google Sheets configured");

    // Test connection
    const sheetsConnected = await testSheetsConnection();
    if (sheetsConnected) {
      console.log("✅ Google Sheets connection successful");
    } else {
      console.warn("⚠️ Google Sheets connection failed");
    }
  } else {
    console.warn("⚠️ Google Sheets not configured");
    console.log("💡 To enable Google Sheets:");
    console.log("   1. Set GOOGLE_SHEET_ID in .env");
    console.log("   2. Set GOOGLE_SERVICE_ACCOUNT_EMAIL in .env");
    console.log("   3. Set GOOGLE_PRIVATE_KEY in .env");
  }

  // Start OpenClaw gateway (if not already running)
  console.log("🦞 Checking OpenClaw gateway...");

  // Check if gateway is already running
  const checkGateway = exec("openclaw status", {
    cwd: process.cwd(),
    env: { ...process.env },
  });

  let gatewayRunning = false;

  checkGateway.stdout?.on("data", (data) => {
    if (data.includes("Gateway") && data.includes("reachable")) {
      gatewayRunning = true;
    }
  });

  checkGateway.on("exit", () => {
    if (gatewayRunning) {
      console.log("✅ OpenClaw gateway already running");
    } else {
      console.log("🦞 Starting OpenClaw gateway...");
      const gateway = exec("openclaw gateway", {
        cwd: process.cwd(),
        env: { ...process.env },
      });

      gateway.stdout?.on("data", (data) => {
        process.stdout.write(data);
      });

      gateway.stderr?.on("data", (data) => {
        process.stderr.write(data);
      });

      gateway.on("exit", (code) => {
        console.error(`❌ OpenClaw gateway exited with code ${code}`);
        process.exit(1);
      });
    }
  });

  console.log("✅ Unity Systems WhatsApp Bot started successfully");
  console.log("📱 WhatsApp bot is now active");
  console.log("🔧 Admin phone:", process.env.ADMIN_PHONE || "Not configured");
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Shutting down gracefully...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n🛑 Shutting down gracefully...");
  process.exit(0);
});

// Start initialization
initialize().catch((error) => {
  console.error("❌ Initialization failed:", error);
  process.exit(1);
});
