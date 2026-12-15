
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import SuperAdminAnalytics from "./SuperAdminAnalytics";
import "./Reports.css";

const EMPTY_FILTERS = {
  from: "",
  to: "",
  teamId: "",
  status: "",
  category: "",
  priority: "",
};

const STATUSES = [
  { value: "OPEN", label: "Open" },
  { value: "ASSIGNED", label: "Assigned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const EXPORTS = [
  {
    label: "Tickets",
    endpoint: "/reports/export/tickets",
    filename: "tickets-report.csv",
  },
  {
    label: "User Analytics",
    endpoint: "/reports/export/users",
    filename: "user-analytics.csv",
  },
  {
    label: "Ticket Activities",
    endpoint: "/reports/export/activities",
    filename: "ticket-activities.csv",
  },
  {
    label: "Audit Logs",
    endpoint: "/reports/export/audit-logs",
    filename: "audit-logs.csv",
  },
];

export default function Reports() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const roleName =
    typeof user?.role === "string"
      ? user.role
      : user?.role?.name;

  const isSuperAdmin = roleName === "SUPER_ADMIN";

  const [report, setReport] = useState({
    status: [],
    priority: [],
    teams: [],
    categories: [],
    daily: [],
  });

  const [teams, setTeams] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState("");
  const [error, setError] = useState("");
  const [teamError, setTeamError] = useState("");

  const loadReports = useCallback(async (query = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports", {
        params: query,
      });

      setReport({
        status: response.data.status || [],
        priority: response.data.priority || [],
        teams: response.data.teams || [],
        categories: response.data.categories || [],
        daily: response.data.daily || [],
      });
    } catch (requestError) {
      console.error("Reports request failed:", requestError);

      if (requestError.response?.status === 403) {
        setError("You are not authorised to view reports.");
      } else if (requestError.response?.status === 401) {
        setError("Your login session has expired. Please log in again.");
      } else {
        setError(
          requestError.response?.data?.message ||
          "Unable to load reports."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTeams = useCallback(async () => {
    try {
      setTeamError("");

      const response = await api.get("/teams");

      const teamList = Array.isArray(response.data)
        ? response.data
        : response.data?.teams || [];

      setTeams(teamList.filter((team) => team.active !== false));
    } catch (requestError) {
      console.error("Team dropdown request failed:", requestError);
      setTeamError("Unable to load teams.");
    }
  }, []);

  useEffect(() => {
    loadReports();
    loadTeams();
  }, [loadReports, loadTeams]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleApplyFilters = (event) => {
    event.preventDefault();

    if (filters.from && filters.to && filters.from > filters.to) {
      setError("From Date cannot be later than To Date.");
      return;
    }

    const query = Object.fromEntries(
      Object.entries(filters).filter(([, value]) => value !== "")
    );

    setAppliedFilters(query);
    loadReports(query);
  };

  const handleClearFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({});
    loadReports({});
  };

  const handleExport = async (item) => {
    try {
      setExporting(item.endpoint);
      setError("");

      const response = await api.get(item.endpoint, {
        params: appliedFilters,
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = item.filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (requestError) {
      console.error("CSV export failed:", requestError);
      setError("Unable to export CSV. Please try again.");
    } finally {
      setExporting("");
    }
  };

  const categories = [
    ...new Set(
      report.categories
        .map((item) => item.category)
        .filter((category) => category && category !== "Unknown")
    ),
  ].sort();

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>
            Monitor ticket distribution, team performance and operational activity.
          </p>
        </div>

        <div className="reports-heading-actions">
          {isSuperAdmin && (
            <button
              type="button"
              className="reports-refresh-btn"
              onClick={() =>
                navigate("/reports/executive-dashboard")
              }
            >
              <span>▦</span>
              Executive Dashboard
              <span>→</span>
            </button>
          )}

          <button
            type="button"
            className="reports-refresh-btn"
            onClick={() => loadReports(appliedFilters)}
            disabled={loading}
          >
            <span>↻</span>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      <section className="reports-filter-card">
        <div className="reports-section-heading">
          <div>
            <h2>Filter Reports</h2>
            <p>Select the criteria to customise your report data.</p>
          </div>
          <span className="reports-filter-icon">☷</span>
        </div>

        <form onSubmit={handleApplyFilters}>
          <div className="reports-filter-grid">
            <div className="reports-field">
              <label htmlFor="report-from">From Date</label>
              <input
                id="report-from"
                type="date"
                name="from"
                value={filters.from}
                max={filters.to || undefined}
                onChange={handleFilterChange}
              />
            </div>

            <div className="reports-field">
              <label htmlFor="report-to">To Date</label>
              <input
                id="report-to"
                type="date"
                name="to"
                value={filters.to}
                min={filters.from || undefined}
                onChange={handleFilterChange}
              />
            </div>

            <div className="reports-field">
              <label htmlFor="report-team">Team</label>
              <select
                id="report-team"
                name="teamId"
                value={filters.teamId}
                onChange={handleFilterChange}
              >
                <option value="">All Teams</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>

              {teamError && (
                <small className="reports-field-error">
                  {teamError}
                </small>
              )}
            </div>

            <div className="reports-field">
              <label htmlFor="report-status">Ticket Status</label>
              <select
                id="report-status"
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
              >
                <option value="">All Statuses</option>
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="reports-field">
              <label htmlFor="report-category">Category</label>
              <select
                id="report-category"
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {categories.length === 0 && (
                <small className="reports-field-hint">
                  No categories available in the current report data.
                </small>
              )}
            </div>

            <div className="reports-field">
              <label htmlFor="report-priority">Priority</label>
              <select
                id="report-priority"
                name="priority"
                value={filters.priority}
                onChange={handleFilterChange}
              >
                <option value="">All Priorities</option>
                {PRIORITIES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="reports-filter-actions">
            <button
              type="submit"
              className="reports-apply-btn"
              disabled={loading}
            >
              Apply Filters
            </button>

            <button
              type="button"
              className="reports-clear-btn"
              onClick={handleClearFilters}
              disabled={loading}
            >
              Clear Filters
            </button>
          </div>
        </form>
      </section>

      <section className="reports-export-card">
        <div className="reports-section-heading">
          <div>
            <h2>Export Reports</h2>
            <p>Download report data as CSV files.</p>
          </div>
        </div>

        <div className="reports-export-actions">
          {EXPORTS.map((item) => (
            <button
              key={item.endpoint}
              type="button"
              className="reports-export-btn"
              onClick={() => handleExport(item)}
              disabled={!!exporting}
            >
              <span>↓</span>
              {exporting === item.endpoint
                ? "Exporting..."
                : item.label}
            </button>
          ))}
        </div>

        <small>Exports use the currently applied filters.</small>
      </section>

      {loading && (
        <div className="reports-loading">
          Updating report data...
        </div>
      )}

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
                {report.status.map((item) => (
                  <tr key={item.status}>
                    <td>
                      <span className="badge">{item.status}</span>
                    </td>
                    <td>{Number(item.count)}</td>
                  </tr>
                ))}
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
                {report.priority.map((item) => (
                  <tr key={item.priority}>
                    <td>
                      <span className="badge">{item.priority}</span>
                    </td>
                    <td>{Number(item.count)}</td>
                  </tr>
                ))}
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
                {report.teams.map((item) => (
                  <tr key={item.team}>
                    <td>{item.team}</td>
                    <td>{Number(item.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <h2>Tickets by Category</h2>
          {report.categories.length === 0 ? (
            <p>No category data found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Tickets</th>
                </tr>
              </thead>
              <tbody>
                {report.categories.map((item) => (
                  <tr key={item.category}>
                    <td>{item.category}</td>
                    <td>{Number(item.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className="card">
        <h2>Tickets Created</h2>
        {report.daily.length === 0 ? (
          <p>No tickets found for the selected filters.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Tickets</th>
              </tr>
            </thead>
            <tbody>
              {report.daily.map((item) => (
                <tr key={item.day}>
                  <td>{item.day}</td>
                  <td>{Number(item.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {isSuperAdmin && <SuperAdminAnalytics />}
    </div>
  );
}
