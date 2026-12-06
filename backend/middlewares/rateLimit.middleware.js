
const rateLimit = require("express-rate-limit");

// Limit repeated failed login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        status: "error",
        message: "Too many login attempts. Please try again later."
    }
});

// Limit account registration attempts
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: "error",
        message: "Too many registration attempts. Please try again later."
    }
});

module.exports = {
    loginLimiter,
    registerLimiter
};
