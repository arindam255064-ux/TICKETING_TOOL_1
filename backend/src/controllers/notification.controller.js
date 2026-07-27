import notificationService from "../services/notification.service.js";

export const getNotifications = async (req, res) => {
  try {

    const data =
      await notificationService.getNotifications(
        req.user.id
      );

    return res.json(data);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load notifications",
    });

  }
};

export const markNotificationRead = async (req, res) => {
  try {

    await notificationService.markRead(
      req.params.id,
      req.user.id
    );

    return res.json({
      message: "Notification marked as read",
    });

  } catch (error) {

    return res.status(
      error.message === "Notification not found"
        ? 404
        : 403
    ).json({
      message: error.message,
    });

  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {

    await notificationService.markAllRead(
      req.user.id
    );

    return res.json({
      message: "All notifications marked as read",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to update notifications",
    });

  }
};