const express = require("express");
const notificationController = require("../controllers/notificationController");

const notificationRouter = express.Router();

// Get all notifications for a user
notificationRouter.get(
  "/notifications/:userId",
  notificationController.getUserNotifications
);

// Get unread count
notificationRouter.get(
  "/notifications/:userId/unread",
  notificationController.getUnreadCount
);

// Mark single notification as read
notificationRouter.put(
  "/notifications/:notificationId/read",
  notificationController.markAsRead
);

// Mark all notifications as read
notificationRouter.put(
  "/notifications/:userId/read-all",
  notificationController.markAllAsRead
);

// Delete notification
notificationRouter.delete(
  "/notifications/:notificationId",
  notificationController.deleteNotification
);

module.exports = notificationRouter;