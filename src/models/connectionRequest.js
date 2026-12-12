const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    userPair: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: ["interested", "ignored", "accepted", "rejected"],
        message: "{VALUE} is invalid status",
      },
      required: true,
    },
  },
  { timestamps: true },
);

connectionRequestSchema.index({ userPair: 1 }, { unique: true });

connectionRequestSchema.pre("validate", function () {
  if (this.senderId.equals(this.receiverId)) {
    throw new Error("You can't send a connection request to yourself!");
  }

  const ids = [this.senderId.toString(), this.receiverId.toString()].sort();

  this.userPair = ids.join("_");
});

module.exports = mongoose.model("ConnectionRequest", connectionRequestSchema);
