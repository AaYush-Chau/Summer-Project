
import "dotenv/config";

import http from "http";
import app from "./src/app.ts";
import connectDB from "./src/config/mongodb.ts";

// ==========================================
// SERVER CONFIGURATION
// ==========================================

const server = http.createServer(app);

const HOST = "127.0.0.1";
const PORT = 9005;

// ==========================================
// START SERVER
// ==========================================

const startServer = async () => {
  try {
    // First connect to MongoDB
    await connectDB();

    // Start server only after successful DB connection
    server.listen(PORT, HOST, () => {
      console.log("Server is running in the port " + PORT);
      console.log("To disconnect server, press CTRL+C");
    });

  } catch (error) {
    console.error("Unable to start server because MongoDB connection failed.");

    process.exit(1);
  }
};

// ==========================================
// SERVER ERROR
// ==========================================

server.on("error", (err) => {
  console.error("Server error:", err.message);
  process.exit(1);
});

// Start application
startServer();
