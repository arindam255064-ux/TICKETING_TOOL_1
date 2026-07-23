
function formatDetails(activity) {
  try {
    const details =
      JSON.parse(activity.details);

    switch (activity.action) {
      case "TICKET_CREATED":
        return (
          <>
            Ticket <b>
              {details.ticketNo}
            </b>{" "}
            was created and assigned to{" "}
            <b>
              {details.assignedTeamName}
            </b>
            .
          </>
        );

      case "STATUS_CHANGED":
        return (
          <>
            Status changed from{" "}
            <b>{details.from}</b>
            {" "}to{" "}
            <b>{details.to}</b>
            .
          </>
        );

      case "COMMENT_ADDED":
        return (
          <>
            Comment added:
            {" "}
            {details.comment}
          </>
        );

      case "TEAM_ASSIGNED":
        return (
          <>
            Ticket reassigned.
          </>
        );

      case "ATTACHMENT_ADDED":
        return (
          <>
            File uploaded:
            {" "}
            {details.fileName}
          </>
        );

        /* ADD HERE */

case "RESPONSE_SLA_BREACHED":
  return (
    <>
      ⏰ Response SLA breached.
    </>
  );

case "RESOLUTION_SLA_BREACHED":
  return (
    <>
      🚨 Resolution SLA breached.
    </>
  );

      default:
        return JSON.stringify(
          details,
          null,
          2
        );
    }
  } catch {
    return activity.details;
  }
}

import {
  useEffect,
  useState
} from "react";

import { api } from "../api";

export default function
ActivityTimeline({
  ticketId
}) {

  const [
    activities,
    setActivities
  ] = useState([]);

  useEffect(() => {

    api
      .get(
        `/tickets/${ticketId}/activity`
      )
      .then((r) =>
        setActivities(
          r.data
        )
      );

  }, [ticketId]);

  return (
    <section className="card">

      <h2>
        Activity Timeline
      </h2>

      {
        activities.map(
          (x) => (

          <div
            key={x.id}
            className="timeline-item"
          >
            <strong>
              {x.action}
            </strong>

            <p>
              {formatDetails(x)}
            </p>

            <small>
              {
                new Date(
                  x.created_at +
                  "Z"
                ).toLocaleString()
              }
            </small>

          </div>

          )
        )
      }

    </section>
  );
}