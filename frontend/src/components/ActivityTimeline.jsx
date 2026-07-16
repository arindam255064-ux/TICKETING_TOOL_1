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
              {x.details}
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