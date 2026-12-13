
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const userModel = require("./models/UserModel");
const captainModel = require("./models/CaptianModel");
const rideModel = require("./models/rideModel");
const BlacklistToken = require("./models/blacklistToken.model");

let io;

const ACTIVE_RIDE_STATUSES = ["accepted", "ongoing"];

const allowedOrigins = [
    "http://localhost:5173",
    "https://kcfkz06n-5173.inc1.devtunnels.ms",
    process.env.FRONTEND_URL,
].filter(Boolean);

// =========================================
// VALIDATE LOCATION
// =========================================

function validateLocation(location) {
    if (!location || typeof location !== "object") {
        return null;
    }

    if (
        location.lat === null ||
        location.lat === undefined ||
        location.lat === "" ||
        location.lng === null ||
        location.lng === undefined ||
        location.lng === ""
    ) {
        return null;
    }

    const lat = Number(location.lat);
    const lng = Number(location.lng);

    if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
    ) {
        return null;
    }

    return { lat, lng };
}

// =========================================
// VALIDATE MONGODB OBJECT ID
// =========================================

function isValidId(id) {
    return (
        typeof id === "string" &&
        mongoose.isValidObjectId(id)
    );
}

// =========================================
// INITIALIZE SOCKET.IO
// =========================================

function initializeSocket(server) {
    io = new Server(server, {
        cors: {
            origin: (origin, callback) => {
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }

                console.error("Socket CORS rejected origin:", origin);

                return callback(
                    new Error("Not allowed by Socket.IO CORS")
                );
            },

            methods: ["GET", "POST"],
            credentials: true,
        },

        transports: ["polling", "websocket"],
    });

    // =========================================
    // SOCKET AUTHENTICATION
    // =========================================

    io.use(async (socket, next) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;
            const requestedRole = socket.handshake.auth?.role;

            console.log("\n========== SOCKET AUTH DEBUG ==========");
            console.log("Socket ID:", socket.id);
            console.log("Origin:", socket.handshake.headers.origin);
            console.log("Requested role:", requestedRole);
            console.log("Cookie received:", Boolean(cookieHeader));

            // Require an explicit role from frontend.
            if (!["user", "captain"].includes(requestedRole)) {
                return next(new Error("Invalid socket role"));
            }

            if (!cookieHeader) {
                return next(new Error("Missing authentication cookie"));
            }

            // Select the correct cookie.
            const cookieName =
                requestedRole === "user"
                    ? "userToken"
                    : "captainToken";

            const token = cookieHeader
                .split(";")
                .map((item) => item.trim())
                .find((item) => item.startsWith(`${cookieName}=`))
                ?.slice(cookieName.length + 1);

            if (!token) {
                console.error(`AUTH FAILED: ${cookieName} missing`);

                return next(
                    new Error("Authentication token missing")
                );
            }

            // Check blacklist.
            const blacklistedToken = await BlacklistToken
                .findOne({ token })
                .select("_id");

            if (blacklistedToken) {
                return next(new Error("Token blacklisted"));
            }

            // Verify JWT.
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // Verify requested role against signed JWT role.
            if (decoded.role !== requestedRole) {
                console.error("AUTH FAILED: Role mismatch", {
                    requestedRole,
                    tokenRole: decoded.role,
                });

                return next(new Error("Socket role mismatch"));
            }

            let account;
            let userId;

            if (requestedRole === "user") {
                if (!decoded.id || !isValidId(decoded.id)) {
                    return next(new Error("Invalid user ID"));
                }

                userId = decoded.id;

                account = await userModel
                    .findById(userId)
                    .select("_id");

            } else {
                if (!decoded._id || !isValidId(decoded._id)) {
                    return next(new Error("Invalid captain ID"));
                }

                userId = decoded._id;

                account = await captainModel
                    .findById(userId)
                    .select("_id");
            }

            if (!account) {
                return next(new Error("Account not found"));
            }

            // Store identity from verified JWT.
            socket.data.userId = String(userId);
            socket.data.userType = requestedRole;

            console.log("AUTH SUCCESS:", {
                userId: socket.data.userId,
                userType: socket.data.userType,
            });

            console.log("=======================================\n");

            next();

        } catch (err) {
            console.error(
                "SOCKET AUTH ERROR:",
                err.name,
                err.message
            );

            next(new Error("Socket authentication failed"));
        }
    });

    // =========================================
    // AUTHENTICATED CONNECTION
    // =========================================

    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        const { userId, userType } = socket.data;

        console.log("Authenticated socket identity:", {
            socketId: socket.id,
            userId,
            userType,
        });

        // =========================================
        // REGISTER AUTHENTICATED SOCKET
        // =========================================

        socket.on("joinRoom", async () => {
            try {
                if (!userId || !userType) {
                    console.error(
                        "JOIN ROOM FAILED: Missing authenticated identity"
                    );

                    return socket.disconnect(true);
                }

                const accountModel =
                    userType === "captain"
                        ? captainModel
                        : userModel;

                // Update latest socket ID.
                await accountModel.findByIdAndUpdate(userId, {
                    $set: {
                        socketId: socket.id,
                    },
                });

                // Join private room using verified identity.
                const privateRoom = `${userType}:${userId}`;

                await socket.join(privateRoom);

                console.log("SOCKET REGISTERED:", {
                    socketId: socket.id,
                    userId,
                    userType,
                    privateRoom,
                });

            } catch (err) {
                console.error("Socket registration error:", err);

                socket.emit("error", {
                    message: "Unable to register socket connection",
                });
            }
        });

        // =========================================
        // CAPTAIN LOCATION UPDATES
        // =========================================

        socket.on("update-location-captain", async (data) => {
            try {
                if (userType !== "captain") {
                    console.error(
                        "CAPTAIN LOCATION REJECTED: Invalid socket role",
                        { userId, userType }
                    );

                    return socket.disconnect(true);
                }

                // Always use authenticated captain ID.
                const captainId = userId;

                const { rideId } = data || {};

                const location = validateLocation(data?.location);

                if (!location) {
                    console.warn(
                        "Invalid captain location:",
                        data?.location
                    );

                    return socket.emit("error", {
                        message: "Invalid captain location data",
                    });
                }

                // =========================================
                // THROTTLE DATABASE LOCATION UPDATES
                // =========================================

                const locationUpdateCutoff = new Date(
                    Date.now() - 10_000
                );

                await captainModel.findOneAndUpdate(
                    {
                        _id: captainId,

                        $or: [
                            {
                                locationUpdatedAt: {
                                    $exists: false,
                                },
                            },
                            {
                                locationUpdatedAt: null,
                            },
                            {
                                locationUpdatedAt: {
                                    $lte: locationUpdateCutoff,
                                },
                            },
                        ],
                    },
                    {
                        $set: {
                            location: {
                                type: "Point",
                                coordinates: [
                                    location.lng,
                                    location.lat,
                                ],
                            },

                            locationUpdatedAt: new Date(),
                        },
                    }
                );

                // No ride means no passenger notification.
                if (!rideId) {
                    return;
                }

                if (!isValidId(rideId)) {
                    console.warn("Invalid ride ID:", rideId);
                    return;
                }

                // =========================================
                // VERIFY RIDE OWNERSHIP
                // =========================================

                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    captainId,

                    status: {
                        $in: ACTIVE_RIDE_STATUSES,
                    },
                }).select("userId captainId status");

                if (!activeRide) {
                    return;
                }

                // =========================================
                // SEND LOCATION TO PASSENGER PRIVATE ROOM
                // =========================================

                const passengerRoom = `user:${activeRide.userId}`;

                io.to(passengerRoom).emit(
                    "captain-location-updated",
                    {
                        rideId: activeRide._id,
                        captainId,
                        location,
                    }
                );

            } catch (err) {
                console.error(
                    "Captain location update error:",
                    err
                );

                socket.emit("error", {
                    message: "Failed to update location",
                });
            }
        });

        // =========================================
        // PASSENGER LOCATION UPDATES
        // =========================================

        socket.on("update-location-user", async (data) => {
            try {
                if (userType !== "user") {
                    console.error(
                        "PASSENGER LOCATION REJECTED: Invalid socket role",
                        { userId, userType }
                    );

                    return socket.disconnect(true);
                }

                // Always use authenticated user ID.
                const authenticatedUserId = userId;

                const { rideId } = data || {};

                const location = validateLocation(data?.location);

                if (!isValidId(rideId) || !location) {
                    return socket.emit("error", {
                        message: "Invalid passenger location data",
                    });
                }

                // =========================================
                // VERIFY PASSENGER OWNS ACTIVE RIDE
                // =========================================

                const activeRide = await rideModel.findOne({
                    _id: rideId,
                    userId: authenticatedUserId,

                    status: {
                        $in: ACTIVE_RIDE_STATUSES,
                    },
                }).select("userId captainId status");

                if (!activeRide || !activeRide.captainId) {
                    return;
                }

                // =========================================
                // SEND LOCATION TO CAPTAIN PRIVATE ROOM
                // =========================================

                const captainRoom = `captain:${activeRide.captainId}`;

                io.to(captainRoom).emit(
                    "user-location-updated",
                    {
                        rideId: activeRide._id,
                        userId: authenticatedUserId,
                        location,
                    }
                );

            } catch (err) {
                console.error(
                    "Passenger location update error:",
                    err
                );

                socket.emit("error", {
                    message: "Failed to update passenger location",
                });
            }
        });

        // =========================================
        // DISCONNECT CLEANUP
        // =========================================

        socket.on("disconnect", async (reason) => {
            console.warn("Socket disconnected:", {
                socketId: socket.id,
                userId,
                userType,
                reason,
            });

            try {
                if (userType === "user") {
                    await userModel.findOneAndUpdate(
                        {
                            _id: userId,
                            socketId: socket.id,
                        },
                        {
                            $unset: {
                                socketId: 1,
                            },
                        }
                    );

                } else if (userType === "captain") {
                    await captainModel.findOneAndUpdate(
                        {
                            _id: userId,
                            socketId: socket.id,
                        },
                        {
                            $unset: {
                                socketId: 1,
                            },
                        }
                    );
                }

                console.log(
                    `Socket cleanup completed: ${socket.id}`
                );

            } catch (err) {
                console.error(
                    "Socket disconnect cleanup error:",
                    err
                );
            }
        });
    });

    return io;
}

// =========================================
// SEND MESSAGE TO A SPECIFIC SOCKET
// =========================================

function sendMessageToSocketID(socketId, eventName, data) {
    if (!io) {
        throw new Error(
            "Socket server has not been initialized yet."
        );
    }

    io.to(socketId).emit(eventName, data);
}

// =========================================
// EXPORTS
// =========================================

module.exports = {
    initializeSocket,
    sendMessageToSocketID,
};
