const express = require("express");
const userRouter = express.Router();
const ConnectionRequest = require("../models/connectionRequest");
const { userAuth } = require("../middlewares/userAuth");
const User = require("../models/user");

const USER_DATA = ["firstName", "lastName", "about", "photoUrl"];

userRouter.get("/user/requests/received", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user;
    const connectionRequests = await ConnectionRequest.find({
      status: "interested",
      receiverId: loggedinUser._id,
    }).populate("senderId", USER_DATA);
    if (connectionRequests.length === 0) {
      throw new Error("No connections found!");
    }
    res.json({
      message: "Data fetched successfully!",
      data: connectionRequests,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user;
    const connections = await ConnectionRequest.find({
      status: "accepted",
      $or: [{ receiverId: loggedinUser._id }, { senderId: loggedinUser._id }],
    })
      .populate("senderId", USER_DATA)
      .populate("receiverId", USER_DATA);
    if (connections.length === 0) {
      throw new Error("No connections found!");
    }
    res.json({ message: "Data fetched successfully!", data: connections });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

userRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user;
    const { page } = req.query || 1;
    let { limit } = req.query || 10;
    limit > 50 ? 50 : limit;
    const skip = (page - 1) * limit;
    const connections = await ConnectionRequest.find({
      $or: [{ senderId: loggedinUser._id }, { receiverId: loggedinUser._id }],
    });
    const hideUsersFromFeed = new Set();
    connections.forEach((user) => {
      hideUsersFromFeed.add(user.senderId.toString());
      hideUsersFromFeed.add(user.receiverId.toString());
      hideUsersFromFeed.add(loggedinUser._id.toString());
    });
    const users = await User.find({
      _id: { $nin: Array.from(hideUsersFromFeed) },
    })
      .select(USER_DATA)
      .skip(skip)
      .limit(limit);
    if (users.length === 0) {
      throw new Error("No users found!");
    }
    res.json({ message: "Data fetched successfully!", data: users });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = userRouter;
