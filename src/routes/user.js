const express = require("express");
const userRouter = express.Router();
const ConnectionRequest = require("../models/connectionRequest");
const { userAuth } = require("../middlewares/userAuth");
const User = require("../models/user");

const USER_DATA = ["firstName", "lastName", "about", "photoUrl"];

// Received connection requests
userRouter.get("/user/requests/received", userAuth, async (req, res) => {
  try {
    const connectionRequests = await ConnectionRequest.find({
      status: "interested",
      receiverId: req.user._id,
    }).populate("senderId", USER_DATA);

    return res.status(200).json({
      message: "Data fetched successfully!",
      data: connectionRequests,
    });
  } catch (err) {
    console.error("Received requests error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

// Accepted connections
userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const connections = await ConnectionRequest.find({
      status: "accepted",
      $or: [{ receiverId: req.user._id }, { senderId: req.user._id }],
    })
      .populate("senderId", USER_DATA)
      .populate("receiverId", USER_DATA);

    return res.status(200).json({
      message: "Data fetched successfully!",
      data: connections,
    });
  } catch (err) {
    console.error("Connections error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

// Feed
userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const requestedLimit = Number.parseInt(req.query.limit, 10) || 10;

    const limit = Math.min(50, Math.max(1, requestedLimit));

    const skip = (page - 1) * limit;

    const connections = await ConnectionRequest.find({
      $or: [{ senderId: loggedInUser._id }, { receiverId: loggedInUser._id }],
    }).select("senderId receiverId");

    const hideUsersFromFeed = new Set([loggedInUser._id.toString()]);

    connections.forEach((connection) => {
      hideUsersFromFeed.add(connection.senderId.toString());
      hideUsersFromFeed.add(connection.receiverId.toString());
    });

    const users = await User.find({
      _id: { $nin: Array.from(hideUsersFromFeed) },
    })
      .select(USER_DATA)
      .sort({ _id: 1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      message: "Data fetched successfully!",
      data: users,
      pagination: {
        page,
        limit,
        count: users.length,
      },
    });
  } catch (err) {
    console.error("Feed error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

module.exports = userRouter;
