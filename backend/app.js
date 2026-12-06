const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const app = express();
app.use(helmet());



const userRoutes = require('./Routes/user.routes');
const cookieParser = require('cookie-parser');
const captainRoutes = require('./Routes/captain.routes');
const authRoutes = require("./Routes/authRoutes");
const mapRoutes = require("./Routes/map.routes");
const rideRoutes = require("./Routes/rideRoutes");



const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true
}));


app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send("Welcome to the Uber API");
});

app.use("/users", userRoutes);
app.use("/captain", captainRoutes);
app.use("/auth", authRoutes);
app.use("/map", mapRoutes);
app.use("/ride", rideRoutes);



// 404 - Route Not Found
app.use((req, res) => {
    return res.status(404).json({
        status: "error",
        message: `Route ${req.method} ${req.originalUrl} not found`
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("API Error:", err.message);

    const statusCode = err.statusCode || err.status || 500;

    return res.status(statusCode).json({
        status: "error",
        message: statusCode >= 500
            ? "Internal server error"
            : err.message
    });
});



module.exports = app;