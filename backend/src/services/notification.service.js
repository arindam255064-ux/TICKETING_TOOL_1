import notificationRepository from "../repositories/notification.repository.js";

class NotificationService {

  async getNotifications(userId) {

    const notifications =
      await notificationRepository.findByUser(userId);

    const unread =
      await notificationRepository.unreadCount(userId);

    return {
      unread,
      notifications,
    };

  }

  async markRead(id, userId) {

    const notification =
      await notificationRepository.findById(id);

    if (!notification) {
      throw new Error("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new Error("Access denied");
    }

    await notificationRepository.markRead(id);

  }

  async markAllRead(userId) {
    await notificationRepository.markAllRead(userId);
  }

}

export default new NotificationService();