
export function getSlaStatus(
  createdAt,
  dueDate,
  status,
  firstResponseAt = null,
  slaPausedAt = null
) {
  // Response SLA is completed after first response
  if (firstResponseAt) {
    return {
      text: "Completed",
      color: "success",
      progress: 100,
      overdue: false,
      paused: false,
    };
  }

  // Completed tickets
  if (
    status === "RESOLVED" ||
    status === "CLOSED" ||
    status === "CANCELLED"
  ) {
    return {
      text: "Completed",
      color: "success",
      progress: 100,
      overdue: false,
      paused: false,
    };
  }

  if (!createdAt || !dueDate) {
    return {
      text: "-",
      color: "default",
      progress: 0,
      overdue: false,
      paused: false,
    };
  }

  const due = new Date(dueDate).getTime();

  const start = new Date(createdAt).getTime();

  // Freeze time at the pause timestamp
  const paused =
    status === "ON_HOLD" && Boolean(slaPausedAt);

  const now = paused
    ? new Date(slaPausedAt).getTime()
    : Date.now();

  const totalDuration = due - start;

  const remaining = due - now;

  const overdue = remaining < 0;

  const totalSeconds = Math.floor(
    Math.abs(remaining) / 1000
  );

  const days = Math.floor(totalSeconds / 86400);

  const hours = Math.floor(
    (totalSeconds % 86400) / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  let timer = "";

  if (days > 0) {
    timer = `${days}d ${hours}h ${minutes}m`;
  } else {
    timer =
      `${String(hours).padStart(2, "0")}:` +
      `${String(minutes).padStart(2, "0")}:` +
      `${String(seconds).padStart(2, "0")}`;
  }

  const progress =
    totalDuration > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (remaining / totalDuration) * 100
          )
        )
      : 0;

  let color = "success";

  if (overdue) {
    color = "error";
  } else if (progress <= 25) {
    color = "warning";
  }

  return {
    text: paused
      ? `Paused · ${overdue ? "Overdue " : ""}${timer}${overdue ? "" : " Remaining"}`
      : overdue
        ? `Overdue ${timer}`
        : `${timer} Remaining`,
    color: paused ? "warning" : color,
    progress,
    overdue,
    paused,
  };
}
