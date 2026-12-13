const userModel = require("../models/UserModel");
const userService = require("../services/user.service");
const { validationResult } = require("express-validator");
const blacklistTokenModel = require("../models/blacklistToken.model");
const jwt = require("jsonwebtoken");
const cookieOptions = require("../cookieOptions");

module.exports.registerUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    const {
      fullname: { firstname, lastname },
      email,
      password
    } = req.body;

    const isUserExist = await userModel.findOne({ email });

    if (isUserExist) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashPassword = await userModel.hashPassword(password);

    const user = await userService.createUser({
      fullname: {
        firstname,
        lastname
      },
      email,
      password: hashPassword
    });

    const token = user.generateToken();

    const safeUser = user.toObject();
    delete safeUser.password;

    return res
      .status(201)
      .cookie("userToken", token, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
      })
      .json({
        status: "success",
        user: safeUser
      });

  } catch (err) {
    next(err);
  }
};




module.exports.loginUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    const user = await userModel
      .findOne({ email })
      .select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = user.generateToken();

    const safeUser = user.toObject();
    delete safeUser.password;



    const response = res.cookie("userToken", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

   

    return response.status(200).json({
      status: "success",
      user: safeUser
    });

  } catch (err) {
    next(err);
  }
};



module.exports.GetUserProfile = async (req, res, next) => {
  res.status(200).json(req.user);
};




module.exports.logoutUser = async (req, res, next) => {
  try {
    const token =
      req.cookies?.userToken ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7)
        : null);

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const alreadyBlacklisted =
          await blacklistTokenModel.findOne({ token });

        if (!alreadyBlacklisted) {
          await blacklistTokenModel.create({
            token,
            expiresAt: new Date(decoded.exp * 1000),
          });
        }
      } catch (error) {
        if (
          error.name !== "TokenExpiredError" &&
          error.name !== "JsonWebTokenError"
        ) {
          throw error;
        }
      }
    }

    res.clearCookie("userToken", cookieOptions);

    return res.status(200).json({
      status: "success",
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
};


