const express = require("express");
const userRouter = express.Router();
const ConnectionRequest = require("../models/connectionRequest");
const { userAuth } = require("../middlewares/userAuth");
const { connection } = require("mongoose");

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
    if (connection.length === 0) {
      throw new Error("No connections found!");
    }
    res.json({ message: "Data fetched successfully!", data: connections });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
module.exports = userRouter;
