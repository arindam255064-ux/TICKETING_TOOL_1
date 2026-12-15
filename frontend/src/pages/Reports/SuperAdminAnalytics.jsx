
import { useCallback, useEffect, useState } from "react";
import { api } from "../../api";

function DataTable({ title, columns, rows, emptyMessage }) {
  return (
    <section className="card">
      <h2>{title}</h2>

      {!rows?.length ? (
        <p>{emptyMessage || "No data found."}</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={
                    row.id ||
                    row.userId ||
                    row.teamId ||
                    row.day ||
                    row.action ||
                    index
                  }
                >
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.render
                        ? column.render(row)
                        : row[column.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <section className="card">
      <p>{label}</p>
      <h2>{Number(value || 0).toLocaleString()}</h2>
    </section>
  );
}

export default function SuperAdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports/super-admin");
      setAnalytics(response.data);
    } catch (requestError) {
      console.error("Super Admin analytics failed:", requestError);

      setError(
        requestError.response?.data?.message ||
          "Unable to load Super Admin analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <section className="card">
        <h2>Super Admin Analytics</h2>
        <p>Loading analytics...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card">
        <h2>Super Admin Analytics</h2>
        <p className="error">{error}</p>

        <button type="button" onClick={loadAnalytics}>
          Retry
        </button>
      </section>
    );
  }

  if (!analytics) return null;

  const users = analytics.userAnalytics || [];
  const teams = analytics.teamAnalytics || [];
  const sla = analytics.slaAnalytics || {};
  const audit = analytics.auditAnalytics || {};

  return (
    <>
      <div className="page-heading-row">
        <div>
          <h2>Super Admin Analytics</h2>
          <p>
            Detailed user, team, SLA and system audit insights.
          </p>
        </div>

        <button
  type="button"
  className="reports-refresh-btn"
  onClick={loadAnalytics}
  disabled={loading}
>
  <span>↻</span>
  Refresh Analytics
</button>
      </div>

      <h2>User Analytics</h2>

      <DataTable
        title="Tickets Raised by User"
        rows={users}
        columns={[
          {
            key: "name",
            label: "Employee",
            render: (row) => row.user?.name || "Unknown User",
          },
          {
            key: "employeeCode",
            label: "Employee Code",
            render: (row) => row.user?.employeeCode || "—",
          },
          {
            key: "email",
            label: "Email",
            render: (row) => row.user?.email || "—",
          },
          { key: "totalTickets", label: "Tickets Raised" },
          {
            key: "mostFrequentCategory",
            label: "Most Frequent Category",
            render: (row) =>
              row.mostFrequentCategory
                ? `${row.mostFrequentCategory.category} (${row.mostFrequentCategory.count})`
                : "—",
          },
          {
            key: "mostFrequentSubject",
            label: "Most Frequent Subject",
            render: (row) =>
              row.mostFrequentSubject
                ? `${row.mostFrequentSubject.subject} (${row.mostFrequentSubject.count})`
                : "—",
          },
        ]}
      />

      <DataTable
        title="User Category Breakdown"
        rows={users.flatMap((user) =>
          (user.categoryBreakdown || []).map((item) => ({
            id: `${user.userId}-${item.category}`,
            employee: user.user?.name || "Unknown User",
            category: item.category,
            count: item.count,
          }))
        )}
        columns={[
          { key: "employee", label: "Employee" },
          { key: "category", label: "Category" },
          { key: "count", label: "Tickets" },
        ]}
      />

      <DataTable
        title="User Subject Breakdown"
        rows={users.flatMap((user) =>
          (user.subjectBreakdown || []).map((item) => ({
            id: `${user.userId}-${item.subject}`,
            employee: user.user?.name || "Unknown User",
            subject: item.subject,
            count: item.count,
          }))
        )}
        columns={[
          { key: "employee", label: "Employee" },
          { key: "subject", label: "Ticket Subject" },
          { key: "count", label: "Tickets" },
        ]}
      />

      <h2>Team Analytics</h2>

      <p>
        Assigned tickets reflect current team assignments.
        Escalation metrics reflect historical escalation records.
        A ticket may have been escalated by a team and subsequently
        reassigned to another team.
      </p>

      <DataTable
        title="Ticket Volume and Escalations by Team"
        rows={teams}
        columns={[
          { key: "team", label: "Team" },
          {
            key: "assignedTickets",
            label: "Currently Assigned Tickets",
          },
          {
            key: "escalationEvents",
            label: "Historical Escalation Events",
          },
          {
            key: "escalatedTickets",
            label: "Distinct Historically Escalated Tickets",
          },
        ]}
      />

      <h2>SLA Analytics</h2>

      <div className="report-grid">
        <Metric
          label="Tickets in Selected Period"
          value={sla.totalTickets}
        />
        <Metric label="Response SLA Met" value={sla.responseMet} />
        <Metric
          label="Response SLA Breached"
          value={sla.responseBreached}
        />
        <Metric
          label="Response Compliance (%)"
          value={sla.responseCompliancePercentage}
        />
        <Metric label="Resolution SLA Met" value={sla.resolutionMet} />
        <Metric
          label="Resolution SLA Breached"
          value={sla.resolutionBreached}
        />
        <Metric
          label="Resolution Compliance (%)"
          value={sla.resolutionCompliancePercentage}
        />
      </div>

      <DataTable
        title="Daily SLA Breach Trend"
        rows={sla.daily || []}
        columns={[
          { key: "day", label: "Date" },
          { key: "responseBreaches", label: "Response Breaches" },
          { key: "resolutionBreaches", label: "Resolution Breaches" },
        ]}
      />

      <h2>Audit Analytics</h2>

      <div className="report-grid">
        <Metric label="Total Audit Events" value={audit.totalEvents} />
        <Metric label="Login Events" value={audit.loginEvents} />
        <Metric label="Escalation Events" value={audit.escalationEvents} />
        <Metric
          label="Distinct Tickets Escalated"
          value={audit.distinctTicketsEscalated}
        />
      </div>

      <DataTable
        title="Audit Events by Action"
        rows={audit.actionBreakdown || []}
        columns={[
          { key: "action", label: "Action" },
          { key: "count", label: "Events" },
        ]}
      />

      <DataTable
        title="Daily Automatic Escalations"
        rows={audit.escalationDaily || []}
        columns={[
          { key: "day", label: "Date" },
          { key: "count", label: "Escalation Events" },
        ]}
      />
    </>
  );
}
