const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const userController = require("../Controllers/user.controller");
const authMiddleware = require('../middlewares/auth.middleware')
const {
    loginLimiter,
    registerLimiter
} = require("../middlewares/rateLimit.middleware");

router.post("/register", registerLimiter, [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("fullname.firstname")
        .trim()
        .notEmpty()
        .withMessage("First name is required")
        .isLength({ min: 3 })
        .withMessage("First name should be at least 3 characters"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password should be at least 6 characters")

], userController.registerUser);


router.post("/login", loginLimiter, [
    body("email")
        .trim()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")

], userController.loginUser);


router.get("/profile", authMiddleware.authUser, userController.GetUserProfile)


router.get("/logout", authMiddleware.authUser, userController.logoutUser)


router.get("/auth-check",authMiddleware.authUser, (req , res)=>{
    res.json({message:"success",role:"user" ,user :req.user })
})



module.exports = router;