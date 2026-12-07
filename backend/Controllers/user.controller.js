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
      .cookie("token", token, {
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

    console.log("LOGIN RESPONSE:", new Date().toISOString());

    console.log("LOGIN COOKIE CONFIG:", {
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      httpOnly: cookieOptions.httpOnly,
      frontendOrigin: req.headers.origin
    });

    const response = res.cookie("token", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const setCookieHeader = res.getHeader("Set-Cookie");

    console.log("COOKIE RESPONSE DEBUG:", {
      cookiePresent: !!setCookieHeader,
      cookieAttributes: setCookieHeader
        ? String(setCookieHeader)
          .replace(/^[^=]+=([^;]*)/, "token=[REDACTED]")
        : null,
      allowOrigin: res.getHeader("Access-Control-Allow-Origin"),
      allowCredentials: res.getHeader("Access-Control-Allow-Credentials")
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
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1];

    if (token) {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const alreadyBlacklisted =
        await blacklistTokenModel.findOne({ token });

      if (!alreadyBlacklisted) {
        await blacklistTokenModel.create({
          token,
          expiresAt: new Date(decoded.exp * 1000)
        });
      }
    }

    res.clearCookie("token", cookieOptions);

    return res.status(200).json({
      status: "success",
      message: "Logged out successfully"
    });

  } catch (err) {
    next(err);
  }
};


