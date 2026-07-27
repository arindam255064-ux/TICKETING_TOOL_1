import prisma from "../prisma/client.js";

class NotificationRepository {

  async findByUser(userId) {
    return prisma.notification.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    });
  }

  async unreadCount(userId) {
    return prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  async findById(id) {
    return prisma.notification.findUnique({
      where: {
        id,
      },
    });
  }

  async markRead(id) {
    return prisma.notification.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });
  }

  async markAllRead(userId) {
    return prisma.notification.updateMany({
      where: {
        userId,
      },
      data: {
        isRead: true,
      },
    });
  }

}

export default new NotificationRepository();