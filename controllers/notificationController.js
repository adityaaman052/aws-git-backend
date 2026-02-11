const Notification = require("../models/notificationModel");

/* ================= GET USER NOTIFICATIONS ================= */
async function getUserNotifications(req, res) {
  const { userId } = req.params;

  try {
    const notifications = await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 }) // Latest first
      .limit(50); // Last 50 notifications

    res.json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
}

/* ================= MARK AS READ ================= */
async function markAsRead(req, res) {
  const { notificationId } = req.params;

  try {
    await Notification.findByIdAndUpdate(notificationId, { read: true });
    res.json({ message: "Notification marked as read" });
  } catch (err) {
    console.error("Error marking notification:", err);
    res.status(500).json({ error: "Failed to mark as read" });
  }
}

/* ================= MARK ALL AS READ ================= */
async function markAllAsRead(req, res) {
  const { userId } = req.params;

  try {
    await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true }
    );
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    console.error("Error marking all notifications:", err);
    res.status(500).json({ error: "Failed to mark all as read" });
  }
}

/* ================= DELETE NOTIFICATION ================= */
async function deleteNotification(req, res) {
  const { notificationId } = req.params;

  try {
    await Notification.findByIdAndDelete(notificationId);
    res.json({ message: "Notification deleted" });
  } catch (err) {
    console.error("Error deleting notification:", err);
    res.status(500).json({ error: "Failed to delete notification" });
  }
}

/* ================= GET UNREAD COUNT ================= */
async function getUnreadCount(req, res) {
  const { userId } = req.params;

  try {
    const count = await Notification.countDocuments({
      recipient: userId,
      read: false,
    });
    res.json({ count });
  } catch (err) {
    console.error("Error getting unread count:", err);
    res.status(500).json({ error: "Failed to get count" });
  }
}

module.exports = {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
};