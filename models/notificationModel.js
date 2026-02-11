const mongoose = require("mongoose");
const { Schema } = mongoose;

const NotificationSchema = new Schema(
  {
    recipient: {
      type: String, // User ID who receives the notification
      required: true,
    },
    sender: {
      type: String, // User ID who triggered the notification
      required: true,
    },
    senderUsername: {
      type: String, // Username for display
      required: true,
    },
    type: {
      type: String,
      enum: ["repo_created", "commit_pushed", "star", "follow"],
      required: true,
    },
    repoId: {
      type: Schema.Types.ObjectId,
      ref: "Repository",
    },
    repoName: {
      type: String,
    },
    message: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Notification = mongoose.model("Notification", NotificationSchema);
module.exports = Notification;