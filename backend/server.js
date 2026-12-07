
const dotenv = require("dotenv");
dotenv.config();

const requiredEnvVariables = [
    "DB_CONNECT",
    "JWT_SECRET"
];

const missingEnvVariables = requiredEnvVariables.filter(
    (variable) => !process.env[variable]
);

if (missingEnvVariables.length > 0) {
    console.error(
        `Missing required environment variables: ${missingEnvVariables.join(", ")}`
    );

    process.exit(1);
}

const http = require("http");
const mongoose = require("mongoose");
const app = require("./app");
app.set("trust proxy", 1);
const { initializeSocket } = require("./socket");

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);
const io = initializeSocket(server);

async function startServer() {
    try {
        await require("./db/db")();

        server.listen(PORT, "0.0.0.0", () => {
            console.log(`Server is working on port ${PORT}`);
        });

    } catch (err) {
        console.error("Server startup failed:", err.message);
        process.exit(1);
    }
}


async function shutdown(signal) {
    console.log(`${signal} received. Shutting down gracefully...`);

    try {
        console.log("Step 1: Closing Socket.IO...");

        io.close();

        console.log("Step 2: Socket.IO close called.");

        console.log("MongoDB readyState:", mongoose.connection.readyState);

        await mongoose.connection.close();

        console.log("Step 3: MongoDB connection closed.");

        process.exit(0);

    } catch (err) {
        console.error("Shutdown error:", err);
        process.exit(1);
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
