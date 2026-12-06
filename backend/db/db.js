
const mongoose = require("mongoose");

async function connectDB() {
    try {
        const databaseURL = process.env.DB_CONNECT;

        if (!databaseURL) {
            throw new Error("DB_CONNECT is not configured");
        }

        await mongoose.connect(databaseURL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("Connected to MongoDB");

        return mongoose.connection;

    } catch (err) {
        console.error("MongoDB connection failed:", err.message);
        throw err;
    }
}

module.exports = connectDB;
