
const userModel = require("../models/UserModel");
const blacklist = require("../models/blacklistToken.model");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const captainModel = require("../models/CaptianModel");

// ================= TOKEN HELPERS =================

function getToken(req, cookieName) {
    const cookieToken = req.cookies?.[cookieName];

    if (cookieToken) {
        return cookieToken;
    }

    const authHeader = req.headers.authorization;

    if (!authHeader) return null;

    const [scheme, token, ...extra] = authHeader.trim().split(/\s+/);

    if (
        scheme?.toLowerCase() !== "bearer" ||
        !token ||
        extra.length > 0
    ) {
        return null;
    }

    return token;
}

function isTokenError(err) {
    return (
        err.name === "JsonWebTokenError" ||
        err.name === "TokenExpiredError" ||
        err.name === "NotBeforeError"
    );
}

// ================= USER AUTH =================

module.exports.authUser = async (req, res, next) => {
    try {
        const token = getToken(req, "userToken");

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const isBlacklisted = await blacklist.findOne({ token });

        if (isBlacklisted) {
            return res.status(401).json({ message: "Token blacklisted" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (
            decoded.role !== "user" ||
            !mongoose.isValidObjectId(decoded.id)
        ) {
            return res.status(401).json({
                message: "Invalid user token"
            });
        }

        const user = await userModel
            .findById(decoded.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = user;
        next();

    } catch (err) {
        console.error("USER AUTH ERROR:", err.message);

        if (isTokenError(err)) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        return next(err);
    }
};

// ================= CAPTAIN AUTH =================

module.exports.authCaptain = async (req, res, next) => {
    try {
        const token = getToken(req, "captainToken");

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const isBlacklisted = await blacklist.findOne({ token });

        if (isBlacklisted) {
            return res.status(401).json({ message: "Token blacklisted" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (
            decoded.role !== "captain" ||
            !mongoose.isValidObjectId(decoded._id)
        ) {
            return res.status(401).json({
                message: "Invalid captain token"
            });
        }

        const captain = await captainModel
            .findById(decoded._id)
            .select("-password");

        if (!captain) {
            return res.status(404).json({
                message: "Captain not found"
            });
        }

        req.captain = captain;
        next();

    } catch (err) {
        console.error("CAPTAIN AUTH ERROR:", err.message);

        if (isTokenError(err)) {
            return res.status(401).json({
                message: "Invalid or expired token"
            });
        }

        return next(err);
    }
};
