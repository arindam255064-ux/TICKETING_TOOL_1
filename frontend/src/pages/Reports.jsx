import {
  useCallback,
  useEffect,
  useState
} from "react";

import { api } from "../api";

export default function Reports() {
  const [report, setReport] = useState({
    status: [],
    priority: [],
    teams: [],
    categories: [],
    daily: []
  });

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadReports =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await api.get("/reports");

        setReport({
          status:
            response.data.status || [],
          priority:
            response.data.priority || [],
          teams:
            response.data.teams || [],
          categories:
            response.data.categories || [],
          daily:
            response.data.daily || []
        });
      } catch (requestError) {
        console.error(
          "Reports request failed:",
          requestError
        );

        if (
          requestError.response?.status ===
          403
        ) {
          setError(
            "You are not authorised to view reports. Login as Admin or Super Admin."
          );
        } else if (
          requestError.response?.status ===
          401
        ) {
          setError(
            "Your login session has expired. Please log in again."
          );
        } else {
          setError(
            requestError.response?.data
              ?.message ||
              "Unable to load reports"
          );
        }
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  if (loading) {
    return (
      <section className="card">
        <h1>Reports</h1>

        <p>
          Loading report data...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <>
        <h1>Reports</h1>

        <section className="card">
          <p className="error">
            {error}
          </p>

          <button
            type="button"
            onClick={loadReports}
          >
            Retry
          </button>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="page-heading-row">
        <div>
          <h1>Reports</h1>

          <p>
            Ticket distribution by status,
            priority, team, category and date.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
        >
          Refresh
        </button>
      </div>

      <div className="report-grid">
        <section className="card">
          <h2>Tickets by Status</h2>

          {report.status.length === 0 ? (
            <p>No status data found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Tickets</th>
                </tr>
              </thead>

              <tbody>
                {report.status.map(
                  (item) => (
                    <tr key={item.status}>
                      <td>
                        <span className="badge">
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {Number(
                          item.count
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Tickets by Priority</h2>

          {report.priority.length === 0 ? (
            <p>No priority data found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Tickets</th>
                </tr>
              </thead>

              <tbody>
                {report.priority.map(
                  (item) => (
                    <tr key={item.priority}>
                      <td>
                        <span className="badge">
                          {item.priority}
                        </span>
                      </td>

                      <td>
                        {Number(
                          item.count
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Tickets by Team</h2>

          {report.teams.length === 0 ? (
            <p>No team data found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Tickets</th>
                </tr>
              </thead>

              <tbody>
                {report.teams.map(
                  (item) => (
                    <tr key={item.team}>
                      <td>{item.team}</td>

                      <td>
                        {Number(
                          item.count
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Tickets by Category</h2>

          {report.categories.length ===
          0 ? (
            <p>
              No category data found.
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Tickets</th>
                </tr>
              </thead>

              <tbody>
                {report.categories.map(
                  (item) => (
                    <tr
                      key={item.category}
                    >
                      <td>
                        {item.category}
                      </td>

                      <td>
                        {Number(
                          item.count
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className="card">
        <h2>
          Tickets Created in the Last 30 Days
        </h2>

        {report.daily.length === 0 ? (
          <p>
            No tickets were created in the
            last 30 days.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Tickets</th>
              </tr>
            </thead>

            <tbody>
              {report.daily.map(
                (item) => (
                  <tr key={item.day}>
                    <td>{item.day}</td>

                    <td>
                      {Number(
                        item.count
                      )}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}