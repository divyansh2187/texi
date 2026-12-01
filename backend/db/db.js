
const mongoose = require("mongoose");

async function connectDB() {
    try {
        await mongoose.connect(process.env.DB_CONNECT);

        console.log("Connected to MongoDB");

        return mongoose.connection;
    } catch (err) {
        console.error("MongoDB connection failed:", err.message);
        throw err;
    }
}

module.exports = connectDB;
