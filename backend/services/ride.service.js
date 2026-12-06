const rideModel = require("../models/rideModel");
const mapService = require("../services/map.service");
const crypto = require("crypto");
const { sendMessageToSocketID } = require("../socket");
const userModel = require("../models/UserModel");
const mongoose = require("mongoose");
const captainModel = require("../models/CaptianModel");


const fareRates = {
    auto: { baseFare: 15, perKm: 10, perMinute: 0.5 },
    car: { baseFare: 20, perKm: 15, perMinute: 0.5 },
    motorcycle: { baseFare: 10, perKm: 7, perMinute: 0.5 },
};

const getFare = async (pickup, destination, vehicleType = "car") => {
    if (!pickup || !destination) {
        throw new Error("Pickup and destination are required to calculate fare");
    }
    const distanceAndTime = await mapService.getDistanceAndTimeService(
        pickup,
        destination,
    );
    const rates = fareRates[vehicleType] || fareRates.car;
    const distanceInKm = distanceAndTime.distance.kilometers;
    const durationInMinutes = distanceAndTime.duration.minutes;

    return {
        amount: Math.ceil(
            rates.baseFare +
            distanceInKm * rates.perKm +
            durationInMinutes * rates.perMinute,
        ),
        duration: Math.ceil(durationInMinutes),
        distance: Math.ceil(distanceInKm),
    };
};

const getOTP = (num) => {
    function generateOTP(num) {
        const otp = crypto
            .randomInt(0, Math.pow(10, num))
            .toString()
            .padStart(num, "0");
        return otp;
    }
    return generateOTP(num);
};

module.exports.createRide = async ({
    user,
    pickup,
    pickupCoordinates,
    destination,
    destinationCoordinates,
    vehicleType,
    distance,
    duration,
}) => {
    try {
        if (!pickup || !destination) {
            throw new Error("Pickup and destination are required to create a ride");
        }

        if (
            !pickupCoordinates ||
            !Number.isFinite(Number(pickupCoordinates.lat)) ||
            !Number.isFinite(Number(pickupCoordinates.lng)) ||
            Number(pickupCoordinates.lat) < -90 ||
            Number(pickupCoordinates.lat) > 90 ||
            Number(pickupCoordinates.lng) < -180 ||
            Number(pickupCoordinates.lng) > 180
        ) {
            throw new Error("Valid passenger GPS coordinates are required");
        }

        if (
            !destinationCoordinates ||
            !Number.isFinite(Number(destinationCoordinates.lat)) ||
            !Number.isFinite(Number(destinationCoordinates.lng)) ||
            Number(destinationCoordinates.lat) < -90 ||
            Number(destinationCoordinates.lat) > 90 ||
            Number(destinationCoordinates.lng) < -180 ||
            Number(destinationCoordinates.lng) > 180
        ) {
            throw new Error("Invalid destination coordinates");
        }
        const fare = await getFare(pickup, destination, vehicleType);

        const newRide = await rideModel.create({
            userId: user,
            pickup,
            destination,
            fare: fare.amount,
            vehicleType,
            duration: fare.duration,
            distance: fare.distance,
            otp: getOTP(4),
            pickupCoordinates: {
                lat: Number(pickupCoordinates.lat),
                lng: Number(pickupCoordinates.lng),
            },
            destinationCoordinates: {
                lat: Number(destinationCoordinates.lat),
                lng: Number(destinationCoordinates.lng),
            },
        });

        delete newRide.otp;

        let captains = [];

        try {
            const nearbyCaptains = await mapService.getCaptainInRadius(
                Number(pickupCoordinates.lat),
                Number(pickupCoordinates.lng),
                5,
            );





            captains = nearbyCaptains.filter(
                captain => captain.vehicle?.vehicleType === vehicleType
            );



        } catch (err) {
            console.error("Captain search failed:", err);
        }

        const ride = await rideModel
            .findById(newRide._id)
            .populate("userId", "fullname email phone")
            .lean();
        delete ride.otp;

        captains.forEach((captain) => {
            if (!captain.socketId) return;

            try {
                sendMessageToSocketID(
                    captain.socketId,
                    "new-ride",
                    ride
                );
            } catch (error) {
                console.error(
                    "Failed to notify captain:",
                    captain._id,
                    error.message
                );
            }
        });

        return {
            ride,
            captains,
        };

    } catch (error) {
        throw error;
    }
};



module.exports.confirmRide = async (rideId, captainId) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            // Atomically reserve this captain
            const captain = await captainModel.findOneAndUpdate(
                {
                    _id: captainId,
                    status: "active",
                    activeRideId: null
                },
                {
                    $set: { activeRideId: rideId }
                },
                {
                    returnDocument: "after",
                    session
                }
            );

            if (!captain) {
                const error = new Error(
                    "Captain is unavailable or already has an active ride"
                );
                error.statusCode = 409;
                throw error;
            }

            // Accept the ride only if it is still pending
            const updatedRide = await rideModel.findOneAndUpdate(
                {
                    _id: rideId,
                    status: "pending"
                },
                {
                    $set: {
                        status: "accepted",
                        captainId: captainId
                    }
                },
                {
                    returnDocument: "after",
                    session
                }
            );

            if (!updatedRide) {
                const error = new Error(
                    "Ride not found or no longer available"
                );
                error.statusCode = 409;
                throw error;
            }
        });

        // Fetch ride details after the transaction commits
        const ride = await rideModel
            .findById(rideId)
            .select("+otp")
            .populate("userId", "fullname email socketId")
            .populate(
                "captainId",
                "fullname email socketId vehicle status location"
            );

        if (!ride) {
            throw new Error("Accepted ride could not be retrieved");
        }

        const rideData = ride.toObject();

        // Send OTP to passenger
        if (rideData.userId?.socketId) {
            sendMessageToSocketID(
                rideData.userId.socketId,
                "ride-confirmed",
                { ride: rideData }
            );
        }

        // Never expose passenger OTP to captain
        delete rideData.otp;

        return rideData;

    } catch (error) {
        throw error;
    } finally {
        await session.endSession();
    }
};



module.exports.startRide = async (rideId, captainId, otp) => {
    try {
        const ride = await rideModel
            .findById(rideId)
            .select("+otp")
            .populate("userId", "fullname email socketId");

        if (!ride) {
            const error = new Error("Ride not found");
            error.statusCode = 404;
            throw error;
        }

        if (String(ride.captainId) !== String(captainId)) {
            const error = new Error("You are not authorized for this ride");
            error.statusCode = 403;
            throw error;
        }

        if (ride.status !== "accepted") {
            const error = new Error("Ride is not in accepted status");
            error.statusCode = 400;
            throw error;
        }

        // Atomic verification: OTP can only be used once
        const updatedRide = await rideModel.findOneAndUpdate(
            {
                _id: rideId,
                captainId: captainId,
                status: "accepted",
                otp: otp,
            },
            {
                $set: {
                    status: "ongoing",
                    startedAt: new Date(),
                },
                $unset: {
                    otp: 1,
                },
            },
            {
                returnDocument: "after",
            }
        )
            .populate("userId", "fullname email socketId")
            .populate(
                "captainId",
                "fullname email socketId vehicle"
            );

        if (!updatedRide) {
            const error = new Error("Invalid OTP or ride already started");
            error.statusCode = 400;
            throw error;
        }

        const rideData = updatedRide.toObject();

        // Notify passenger that the ride has started
        if (rideData.userId?.socketId) {
            sendMessageToSocketID(
                rideData.userId.socketId,
                "ride-started",
                { ride: rideData }
            );
        }

        return rideData;

    } catch (error) {
        throw error;
    }
};




module.exports.completeRide = async (rideId, captainId) => {
    const session = await mongoose.startSession();

    try {
        let rideData;

        await session.withTransaction(async () => {
            const ride = await rideModel.findOneAndUpdate(
                {
                    _id: rideId,
                    captainId: captainId,
                    status: "ongoing",
                },
                {
                    $set: {
                        status: "completed",
                        completedAt: new Date(),
                    },
                },
                {
                    returnDocument: "after",
                    session,
                }
            )
                .populate("userId", "fullname email socketId")
                .populate("captainId", "fullname email vehicle");

            if (!ride) {
                const error = new Error(
                    "Ride not found, not assigned to you, or not ongoing"
                );
                error.statusCode = 400;
                throw error;
            }

            // Release the captain's active ride slot
            await captainModel.updateOne(
                {
                    _id: captainId,
                    activeRideId: rideId,
                },
                {
                    $set: {
                        activeRideId: null,
                    },
                },
                { session }
            );

            rideData = ride.toObject();
        });

        // Notify passenger after successful transaction
        if (rideData.userId?.socketId) {
            sendMessageToSocketID(
                rideData.userId.socketId,
                "ride-completed",
                { ride: rideData }
            );
        }

        return rideData;

    } finally {
        await session.endSession();
    }
};




module.exports.getOTP = getOTP;
module.exports.getFare = getFare;
