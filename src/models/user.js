const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minLength: 2,
      maxLength: 30,
    },

    lastName: {
      type: String,
      trim: true,
      maxLength: 30,
      default: "",
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxLength: 254,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: "Invalid email address",
      },
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    gender: {
      type: String,
      enum: ["male", "female", "others"],
      default: "others",
    },

    age: {
      type: Number,
      min: 18,
      max: 100,
    },

    photoUrl: {
      type: String,
      trim: true,
      default:
        "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg",
      validate: {
        validator: (value) =>
          validator.isURL(value, {
            protocols: ["http", "https"],
            require_protocol: true,
          }),
        message: "Invalid photo URL",
      },
    },

    skills: {
      type: [
        {
          type: String,
          trim: true,
          minLength: 1,
          maxLength: 30,
        },
      ],
      default: [],
      validate: {
        validator: (value) =>
          value.length <= 15 &&
          new Set(value.map((skill) => skill.toLowerCase())).size ===
            value.length,
        message: "Maximum 15 unique skills are allowed",
      },
    },

    about: {
      type: String,
      trim: true,
      maxLength: 300,
      default: "Passionate developer who loves coding and learning new things.",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.compareUserPassword = async function (inputPassword) {
  return bcrypt.compare(inputPassword, this.password);
};

userSchema.methods.getJwt = function () {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ _id: this._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
    algorithm: "HS256",
  });
};

module.exports = mongoose.model("User", userSchema);
