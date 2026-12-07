const userModel = require("../models/UserModel");
const blacklist = require("../models/blacklistToken.model");
const jwt = require("jsonwebtoken");
const captainModel = require("../models/CaptianModel");


function getToken(req) {
  const cookieToken = req.cookies?.token;

  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return null;
  }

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


// ================= USER AUTH =================


module.exports.authUser = async (req, res, next) => {
  try {
    const token = getToken(req);

    console.log("AUTH CHECK DEBUG:", {
      time: new Date().toISOString(),
      hasCookie: !!req.cookies?.token,
      hasToken: !!token,
      origin: req.headers.origin
    });

    console.log("===== USER AUTH DEBUG =====");
    console.log("URL:", req.originalUrl);
    console.log("Method:", req.method);
    console.log("Cookie received:", !!req.cookies?.token);
    console.log("Token found:", !!token);
    console.log("Origin:", req.headers.origin);
    console.log("===========================");

    if (!token) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    const isBlacklisted = await blacklist.findOne({ token });

    if (isBlacklisted) {
      return res.status(401).json({
        message: "Token blacklisted"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "user") {
      return res.status(403).json({
        message: "Access denied"
      });
    }

    const user = await userModel
      .findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    req.user = user;
    next();

  } catch (err) {
    console.error("USER AUTH ERROR:", err.message);

    if (
      err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError"
    ) {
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

    const token = getToken(req);

    if (!token) {

      return res.status(401).json({
        message: "Unauthorized"
      });

    }

    // CHECK BLACKLIST
    const isBlacklisted =
      await blacklist.findOne({ token });

    if (isBlacklisted) {

      return res.status(401).json({
        message: "Token blacklisted"
      });

    }

    // VERIFY TOKEN
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // ROLE CHECK
    if (decoded.role !== "captain") {

      return res.status(403).json({
        message: "Access denied"
      });

    }

    // FIND CAPTAIN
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
    if (
      err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError" ||
      err.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired token"
      });
    }

    return next(err);
  }

};