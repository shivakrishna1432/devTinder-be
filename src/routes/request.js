const express = require("express");
const mongoose = require("mongoose");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { userAuth } = require("../middlewares/userAuth");

const connectionRequestRouter = express.Router();

const createUserPair = (userId1, userId2) => {
  return [userId1.toString(), userId2.toString()].sort().join("_");
};

// Send connection request
connectionRequestRouter.post(
  "/request/send/:status/:userId",
  userAuth,
  async (req, res) => {
    try {
      const { userId: receiverId, status } = req.params;
      const senderId = req.user._id;

      const allowedStatus = ["interested", "ignored"];

      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid request status",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(receiverId)) {
        return res.status(400).json({
          message: "Invalid user ID",
        });
      }

      if (senderId.toString() === receiverId) {
        return res.status(400).json({
          message: "You cannot send a request to yourself",
        });
      }

      const receiver = await User.findById(receiverId);

      if (!receiver) {
        return res.status(404).json({
          message: "Receiver not found",
        });
      }

      const userPair = createUserPair(senderId, receiverId);

      const existingConnection = await ConnectionRequest.findOne({
        $or: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      });

      if (existingConnection) {
        if (existingConnection.status === "rejected") {
          existingConnection.senderId = senderId;
          existingConnection.receiverId = receiverId;
          existingConnection.status = status;
          existingConnection.userPair = userPair;

          const updatedRequest = await existingConnection.save();

          return res.status(200).json({
            message: "New connection request sent successfully",
            data: updatedRequest,
          });
        }

        return res.status(409).json({
          message: "Connection request already exists",
        });
      }

      const connectionRequest = new ConnectionRequest({
        senderId,
        receiverId,
        status,
        userPair,
      });

      const data = await connectionRequest.save();

      return res.status(201).json({
        message: "Connection request sent successfully",
        data,
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({
          message: "Connection request already exists",
        });
      }

      console.error("Send connection request error:", err);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

// Accept or reject connection request
connectionRequestRouter.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const { status, requestId } = req.params;
      const loggedInUser = req.user;

      const allowedStatus = ["accepted", "rejected"];

      if (!allowedStatus.includes(status)) {
        return res.status(400).json({
          message: "Invalid review status",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(requestId)) {
        return res.status(400).json({
          message: "Invalid request ID",
        });
      }

      const connectionRequest = await ConnectionRequest.findOne({
        _id: requestId,
        status: "interested",
        receiverId: loggedInUser._id,
      });

      if (!connectionRequest) {
        return res.status(404).json({
          message: "Connection request not found",
        });
      }

      connectionRequest.status = status;
      await connectionRequest.save();

      return res.status(200).json({
        message: `Connection request ${status} successfully`,
        data: connectionRequest,
      });
    } catch (err) {
      console.error("Review connection request error:", err);

      return res.status(500).json({
        message: "Internal server error",
      });
    }
  },
);

module.exports = connectionRequestRouter;
