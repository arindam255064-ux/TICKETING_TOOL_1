import {
  useCallback,
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";
import { api } from "../api";

export default function NotificationBell() {
  const [open, setOpen] =
    useState(false);

  const [data, setData] =
    useState({
      unread: 0,
      notifications: []
    });

  const [error, setError] =
    useState("");

  const loadNotifications =
    useCallback(async () => {
      try {
        const response =
          await api.get(
            "/notifications"
          );

        setData(response.data);
        setError("");
      } catch (requestError) {
        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load notifications"
        );
      }
    }, []);

  useEffect(() => {
    loadNotifications();

    const intervalId = setInterval(
      loadNotifications,
      30000
    );

    return () => {
      clearInterval(intervalId);
    };
  }, [loadNotifications]);

  async function markRead(
    notification
  ) {
    if (!notification.is_read) {
      await api.patch(
        `/notifications/${notification.id}/read`
      );
    }

    await loadNotifications();
  }

  async function markAllRead() {
    await api.patch(
      "/notifications/read-all"
    );

    await loadNotifications();
  }

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-button secondary"
        onClick={() =>
          setOpen((previous) => !previous)
        }
      >
        <span aria-hidden="true">
          🔔
        </span>

        {data.unread > 0 && (
          <span className="notification-count">
            {data.unread > 99
              ? "99+"
              : data.unread}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <strong>Notifications</strong>

            {data.unread > 0 && (
              <button
                type="button"
                className="notification-read-all"
                onClick={markAllRead}
              >
                Mark all read
              </button>
            )}
          </div>

          {error && (
            <p className="error">
              {error}
            </p>
          )}

          {data.notifications.length ===
          0 ? (
            <p className="notification-empty">
              No notifications.
            </p>
          ) : (
            data.notifications.map(
              (notification) => (
                <Link
                  key={notification.id}
                  className={
                    notification.is_read
                      ? "notification-item"
                      : "notification-item notification-unread"
                  }
                  to={
                    notification.ticket_id
                      ? `/tickets/${notification.ticket_id}`
                      : "/"
                  }
                  onClick={() =>
                    markRead(notification)
                  }
                >
                  <strong>
                    {notification.title}
                  </strong>

                  <span>
                    {notification.message}
                  </span>

                  <small>
                    {new Date(
                      `${notification.created_at.replace(
                        " ",
                        "T"
                      )}Z`
                    ).toLocaleString()}
                  </small>
                </Link>
              )
            )
          )}
        </div>
      )}
    </div>
  );
}