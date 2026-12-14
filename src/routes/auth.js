const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const validator = require("validator");
const { run } = require("../utils/SesEmail");
const { welcomeEmailTemplate } = require("../utils/emailTemplates");

const authRouter = express.Router();

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
};

authRouter.post("/signup", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      age,
      gender,
      about,
      photoUrl,
    } = req.body;

    if (
      typeof firstName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid input",
      });
    }

    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, including uppercase, lowercase, number and symbol",
      });
    }
    const normalizedFirstName = firstName.trim();
    if (normalizedFirstName.length < 2 || normalizedFirstName.length > 30) {
      return res.status(400).json({
        message: "First name must be between 2 and 30 characters",
      });
    }
    const normalizedEmail = email.trim().toLowerCase();

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      firstName: normalizedFirstName,
      lastName,
      email: normalizedEmail,
      password: hashedPassword,
      age,
      gender,
      about,
      photoUrl,
    });

    await user.save();

    run(
      process.env.SES_TEST_RECIPIENT,
      welcomeEmailTemplate(user.firstName),
    ).catch((err) => {
      console.error("Welcome email failed:", err.name, err.message);
    });

    return res.status(201).json({
      message: "User registered successfully",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
      });
    }

    console.error("Signup error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordMatched = await user.compareUserPassword(password);

    if (!isPasswordMatched) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = user.getJwt();

    res.cookie("token", token, cookieOptions);

    const userObject = user.toObject();
    delete userObject.password;

    return res.status(200).json({
      message: "Login successful",
      user: userObject,
    });
  } catch (err) {
    console.error("Login error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

authRouter.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions);

  return res.status(200).json({
    message: "Logout successful",
  });
});

module.exports = authRouter;
