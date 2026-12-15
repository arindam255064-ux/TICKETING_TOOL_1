
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { api } from "../../api";
import "./ExecutiveDashboard.css";

const formatNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-IN")
    : "0";
};

const formatPercentage = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? `${number.toFixed(2)}%`
    : "0.00%";
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("en-IN");
};

function MetricCard({ title, value, description, className = "" }) {
  const displayValue =
    typeof value === "string" &&
    (value.includes("%") || value.includes("days") || value.startsWith("+") || value.startsWith("-"))
      ? value
      : formatNumber(value);

  return (
    <div className={`executive-metric-card ${className}`}>
      <span className="executive-metric-title">{title}</span>

      <strong className="executive-metric-value">
        {displayValue}
      </strong>

      {description && (
        <span className="executive-metric-description">
          {description}
        </span>
      )}
    </div>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="executive-section">
      <div className="executive-section-heading">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>

      {children}
    </section>
  );
}

function ExecutiveDashboard() {
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth?.user);

  const roleName =
    user?.role?.name ||
    user?.roleName ||
    user?.role ||
    "";

  const isSuperAdmin = roleName === "SUPER_ADMIN";

  // Dashboard data
  const [data, setData] = useState(null);
  const [agingData, setAgingData] = useState(null);
  const [backlogData, setBacklogData] = useState(null);
  const [reopenedData, setReopenedData] = useState(null);
  const [timeInStatusData, setTimeInStatusData] = useState(null);
  // Loading states
  const [loading, setLoading] = useState(true);
  const [agingLoading, setAgingLoading] = useState(false);
  const [backlogLoading, setBacklogLoading] = useState(false);
  const [reopenedLoading, setReopenedLoading] = useState(false);
  const [timeInStatusLoading, setTimeInStatusLoading] = useState(false);
  // Error states
  const [error, setError] = useState("");
  const [agingError, setAgingError] = useState("");
  const [backlogError, setBacklogError] = useState("");
  const [reopenedError, setReopenedError] = useState("");
  const [timeInStatusError, setTimeInStatusError] = useState("");
  // Date filters
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // --------------------------------------------------
  // MAIN EXECUTIVE DASHBOARD API
  // --------------------------------------------------

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get(
        "/reports/executive-dashboard",
        { params }
      );

      setData(response.data);
    } catch (err) {
      console.error("Executive dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load executive dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  // --------------------------------------------------
  // TICKET AGING ANALYSIS API
  // --------------------------------------------------

  const loadTicketAging = useCallback(async () => {
    try {
      setAgingLoading(true);
      setAgingError("");

      const params = {};

      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get(
        "/reports/ticket-aging",
        { params }
      );

      setAgingData(response.data);
    } catch (err) {
      console.error("Ticket aging error:", err);

      setAgingError(
        err.response?.data?.message ||
          "Unable to load ticket aging analysis."
      );
    } finally {
      setAgingLoading(false);
    }
  }, [from, to]);

  // --------------------------------------------------
  // BACKLOG ANALYSIS API
  // --------------------------------------------------

  const loadBacklogAnalysis = useCallback(async () => {
    try {
      setBacklogLoading(true);
      setBacklogError("");

      const params = {};

      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get(
        "/reports/backlog-analysis",
        { params }
      );

      setBacklogData(response.data);
    } catch (err) {
      console.error("Backlog analysis error:", err);

      setBacklogError(
        err.response?.data?.message ||
          "Unable to load backlog analysis."
      );
    } finally {
      setBacklogLoading(false);
    }
  }, [from, to]);

  // --------------------------------------------------
  // REOPENED TICKETS ANALYSIS API
  // --------------------------------------------------

  const loadReopenedTickets = useCallback(async () => {
    try {
      setReopenedLoading(true);
      setReopenedError("");

      const params = {};
      if (from) params.from = from;
      if (to) params.to = to;

      const response = await api.get(
        "/reports/reopened-tickets",
        { params }
      );

      setReopenedData(response.data);
    } catch (err) {
      console.error("Reopened tickets error:", err);
      setReopenedError(
        err.response?.data?.message ||
          "Unable to load reopened tickets analysis."
      );
    } finally {
      setReopenedLoading(false);
    }
  }, [from, to]);

  // --------------------------------------------------
// TIME IN STATUS ANALYSIS API
// --------------------------------------------------

const loadTimeInStatus = useCallback(async () => {
  try {
    setTimeInStatusLoading(true);
    setTimeInStatusError("");

    const params = {};

    if (from) params.from = from;
    if (to) params.to = to;

    const response = await api.get(
      "/reports/time-in-status",
      { params }
    );

    setTimeInStatusData(response.data);
  } catch (err) {
    console.error("Time in status error:", err);

    setTimeInStatusError(
      err.response?.data?.message ||
        "Unable to load time-in-status analysis."
    );
  } finally {
    setTimeInStatusLoading(false);
  }
}, [from, to]);

  // --------------------------------------------------
  // REFRESH ALL DASHBOARD SECTIONS
  // --------------------------------------------------

  const refreshAll = useCallback(() => {
    loadDashboard();
    loadTicketAging();
    loadBacklogAnalysis();
    loadReopenedTickets();
    loadTimeInStatus();
  }, [
    loadDashboard,
    loadTicketAging,
    loadBacklogAnalysis,
    loadReopenedTickets,
    loadTimeInStatus,
  ]);

  useEffect(() => {
    if (isSuperAdmin) {
      refreshAll();
    } else {
      setLoading(false);
    }
  }, [isSuperAdmin, refreshAll]);

  // --------------------------------------------------
  // ACCESS CONTROL
  // --------------------------------------------------

  if (!isSuperAdmin) {
    return (
      <div className="executive-access-denied">
        <h2>Access Denied</h2>

        <p>
          Only Super Admins can access the Executive Dashboard.
        </p>

        <button onClick={() => navigate("/reports")}>
          Back to Reports
        </button>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="executive-loading">
        Loading Executive Dashboard...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="executive-error">
        <h2>Unable to load dashboard</h2>

        <p>{error}</p>

        <button onClick={refreshAll}>
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  // --------------------------------------------------
  // MAIN DASHBOARD DATA
  // --------------------------------------------------

  const {
    kpis = {},
    ticketTrend = [],
    teamPerformance = [],
    grievanceAnalytics = {},
    securityAnalytics = {},
  } = data;

  // --------------------------------------------------
  // TICKET AGING DATA
  // --------------------------------------------------

  const {
    totalUnresolved = 0,
    averageAgeDays = 0,
    bucketSummary = [],
    prioritySummary = [],
    tickets = [],
  } = agingData || {};

  // --------------------------------------------------
  // BACKLOG DATA
  // --------------------------------------------------

  const {
    currentBacklog = 0,
    createdInPeriod = 0,
    resolvedInPeriod = 0,
    netChange = 0,
    dailyTrend = [],
  } = backlogData || {};

  // --------------------------------------------------
  // REOPENED TICKETS DATA
  // --------------------------------------------------

  const {
    totalReopenedEvents = 0,
    totalReopenedTickets = 0,
    totalResolvedTickets = 0,
    reopeningRate = 0,
    dailyTrend: reopenedDailyTrend = [],
    tickets: reopenedTickets = [],
  } = reopenedData || {};

  // --------------------------------------------------
// TIME IN STATUS DATA
// --------------------------------------------------

const {
  totalTickets: timeStatusTotalTickets = 0,
  statusSummary = [],
  tickets: timeStatusTickets = [],
} = timeInStatusData || {};

  // --------------------------------------------------
  // CHART CALCULATIONS
  // --------------------------------------------------

  const maxTrend = Math.max(
    1,
    ...ticketTrend.map((item) =>
      Math.max(
        Number(item.created) || 0,
        Number(item.resolved) || 0
      )
    )
  );

  const maxTeamTickets = Math.max(
    1,
    ...teamPerformance.map(
      (item) => Number(item.activeTickets) || 0
    )
  );

  const maxAgingBucket = Math.max(
    1,
    ...bucketSummary.map(
      (item) => Number(item.count) || 0
    )
  );

  const maxPriorityCount = Math.max(
    1,
    ...prioritySummary.map(
      (item) => Number(item.count) || 0
    )
  );

  const maxBacklogTrend = Math.max(
    1,
    ...dailyTrend.map((item) =>
      Math.max(
        Number(item.created) || 0,
        Number(item.resolved) || 0,
        Number(item.backlog) || 0
      )
    )
  );

  const maxStatusDays = Math.max(
  1,
  ...statusSummary.map(
    (item) => Number(item.totalDays) || 0
  )
);

  // --------------------------------------------------
  // MAIN RENDER
  // --------------------------------------------------

  return (
    <div className="executive-dashboard">

      {/* DASHBOARD HEADER */}

      <div className="executive-dashboard-header">
        <div>
          <h1>Executive Dashboard</h1>

          <p>
            Organisation-wide ticket, team, SLA, grievance and
            security overview.
          </p>
        </div>

        <div className="executive-header-actions">
          <button
            className="executive-back-btn"
            onClick={() => navigate("/reports")}
          >
            Back to Reports
          </button>

          <button
            className="reports-refresh-btn"
            onClick={refreshAll}
            disabled={
              loading ||
              agingLoading ||
              backlogLoading ||
              reopenedLoading ||
              timeInStatusLoading
            }
          >
            <span>↻</span>

            {loading || agingLoading || backlogLoading || reopenedLoading || timeInStatusLoading
              ? "Refreshing..."
              : "Refresh Dashboard"}
          </button>
        </div>
      </div>

      {error && (
        <div className="executive-inline-error">
          {error}
        </div>
      )}

      {/* DATE FILTERS */}

      <div className="executive-filter-panel">
        <div className="executive-filter-item">
          <label htmlFor="executive-from">
            From date
          </label>

          <input
            id="executive-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => setFrom(event.target.value)}
          />
        </div>

        <div className="executive-filter-item">
          <label htmlFor="executive-to">
            To date
          </label>

          <input
            id="executive-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>

        <button
          className="executive-apply-btn"
          onClick={refreshAll}
          disabled={
            loading ||
            agingLoading ||
            backlogLoading ||
            reopenedLoading ||
            timeInStatusLoading
          }
        >
          Apply Filters
        </button>

        <button
          className="executive-clear-btn"
          onClick={() => {
            setFrom("");
            setTo("");
          }}
          disabled={
            loading ||
            agingLoading ||
            backlogLoading ||
            reopenedLoading ||
            timeInStatusLoading ||
            (!from && !to)
          }
        >
          Clear
        </button>
      </div>

      <div className="executive-filter-note">
        Date filters apply to ticket trends, grievances, audit
        activity, ticket aging, backlog and reopened-ticket analysis. The operational
        ticket KPI cards show current all-time ticket data.
      </div>

      {/* ==================================================
          EXECUTIVE OVERVIEW
      ================================================== */}

      <Section
        title="Executive Overview"
        description="Current overall ticket position and SLA performance."
      >
        <div className="executive-metrics-grid">
          <MetricCard
            title="Total Tickets"
            value={kpis.totalTickets}
            description="All tickets"
          />

          <MetricCard
            title="Open Tickets"
            value={kpis.openTickets}
            description="Currently active"
          />

          <MetricCard
            title="Overdue Tickets"
            value={kpis.overdueTickets}
            description="Past resolution due date"
            className="metric-warning"
          />

          <MetricCard
            title="Unassigned Tickets"
            value={kpis.unassignedTickets}
            description="Active tickets without a team"
          />

          <MetricCard
            title="Created Today"
            value={kpis.createdToday}
          />

          <MetricCard
            title="Resolved Today"
            value={kpis.resolvedToday}
          />

          <MetricCard
            title="Response SLA Compliance"
            value={formatPercentage(kpis.responseCompliance)}
          />

          <MetricCard
            title="Resolution SLA Compliance"
            value={formatPercentage(kpis.resolutionCompliance)}
          />
        </div>
      </Section>

      {/* ==================================================
          TICKET AGING ANALYSIS
      ================================================== */}

      <Section
        title="Ticket Aging Analysis"
        description="How long unresolved tickets have remained open."
      >
        {agingLoading && !agingData ? (
          <div className="executive-empty">
            Loading ticket aging analysis...
          </div>
        ) : agingError && !agingData ? (
          <div className="executive-inline-error">
            {agingError}

            <button onClick={loadTicketAging}>
              Retry
            </button>
          </div>
        ) : agingData ? (
          <>
            {agingError && (
              <div className="executive-inline-error">
                {agingError}
              </div>
            )}

            <div className="executive-metrics-grid">
              <MetricCard
                title="Unresolved Tickets"
                value={totalUnresolved}
                description="Currently unresolved"
              />

              <MetricCard
                title="Average Ticket Age"
                value={`${formatNumber(averageAgeDays)} days`}
                description="Calendar age, not SLA-adjusted"
              />
            </div>

            <h3 className="executive-subheading">
              Aging Bucket Distribution
            </h3>

            {bucketSummary.length === 0 ? (
              <div className="executive-empty">
                No unresolved ticket aging data available.
              </div>
            ) : (
              <div className="executive-aging-list">
                {bucketSummary.map((item, index) => {
                  const count = Number(item.count) || 0;

                  const label =
                    item.bucket ||
                    item.label ||
                    item.agingBucket ||
                    `Bucket ${index + 1}`;

                  return (
                    <div
                      className="executive-aging-row"
                      key={label}
                    >
                      <span className="executive-aging-label">
                        {String(label).replaceAll("_", " ")}
                      </span>

                      <div className="executive-aging-bar-track">
                        <div
                          className="executive-aging-bar-fill"
                          style={{
                            width: `${
                              (count / maxAgingBucket) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <strong>{formatNumber(count)}</strong>
                    </div>
                  );
                })}
              </div>
            )}

            <h3 className="executive-subheading">
              Priority-wise Unresolved Tickets
            </h3>

            {prioritySummary.length === 0 ? (
              <div className="executive-empty">
                No priority breakdown available.
              </div>
            ) : (
              <div className="executive-aging-list">
                {prioritySummary.map((item, index) => {
                  const count = Number(item.count) || 0;

                  const label =
                    item.priority ||
                    item.label ||
                    `Priority ${index + 1}`;

                  return (
                    <div
                      className="executive-aging-row"
                      key={label}
                    >
                      <span className="executive-aging-label">
                        {String(label).replaceAll("_", " ")}
                      </span>

                      <div className="executive-aging-bar-track">
                        <div
                          className="executive-aging-bar-fill priority-aging-fill"
                          style={{
                            width: `${
                              (count / maxPriorityCount) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <strong>{formatNumber(count)}</strong>
                    </div>
                  );
                })}
              </div>
            )}

            <h3 className="executive-subheading">
              Unresolved Ticket Details
            </h3>

            {tickets.length === 0 ? (
              <div className="executive-empty">
                There are no unresolved tickets.
              </div>
            ) : (
              <div
                className="executive-table-wrapper executive-unresolved-ticket-scroll"
                style={{
                  maxHeight: "320px",
                  overflowY: "auto",
                  overflowX: "auto",
                  overscrollBehaviorY: "contain",
                  WebkitOverflowScrolling: "touch",
                }}
              >
                <table className="executive-table">
                  <thead>
                    <tr>
                      <th>Ticket Number</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Assigned Team</th>
                      <th>Created By</th>
                      <th>Created Date</th>
                      <th>Age (Days)</th>
                      <th>Aging Bucket</th>
                    </tr>
                  </thead>

                  <tbody>
                    {tickets.map((ticket) => (
                      <tr key={ticket.id}>
                        <td>{ticket.ticketNumber || "-"}</td>
                        <td>{ticket.title || "-"}</td>
                        <td>{ticket.category || "-"}</td>
                        <td>{ticket.priority || "-"}</td>
                        <td>{ticket.status || "-"}</td>

                        <td>
                          {ticket.assignedTeam?.name || "-"}
                        </td>

                        <td>
                          {ticket.createdBy?.name || "-"}
                        </td>

                        <td>{formatDate(ticket.createdAt)}</td>

                        <td>
                          <strong>
                            {formatNumber(ticket.ageDays)}
                          </strong>
                        </td>

                        <td>
                          {String(
                            ticket.agingBucket || "-"
                          ).replaceAll("_", " ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <div className="executive-empty">
            Ticket aging data is not available.
          </div>
        )}
      </Section>

      {/* ==================================================
          BACKLOG ANALYSIS
      ================================================== */}

      <Section
        title="Backlog Analysis"
        description="Understand the current unresolved workload and whether the backlog is growing or shrinking."
      >
        {backlogLoading && !backlogData ? (
          <div className="executive-empty">
            Loading backlog analysis...
          </div>
        ) : backlogError && !backlogData ? (
          <div className="executive-inline-error">
            {backlogError}

            <button onClick={loadBacklogAnalysis}>
              Retry
            </button>
          </div>
        ) : backlogData ? (
          <>
            {backlogError && (
              <div className="executive-inline-error">
                {backlogError}
              </div>
            )}

            <div className="executive-metrics-grid">
              <MetricCard
                title="Current Backlog"
                value={currentBacklog}
                description="Currently unresolved tickets"
              />

              <MetricCard
                title="Tickets Created"
                value={createdInPeriod}
                description="Selected reporting period"
              />

              <MetricCard
                title="Tickets Resolved"
                value={resolvedInPeriod}
                description="Selected reporting period"
              />

              <MetricCard
                title="Net Backlog Change"
                value={`${
                  netChange > 0 ? "+" : ""
                }${formatNumber(netChange)}`}
                description={
                  netChange > 0
                    ? "Backlog increased"
                    : netChange < 0
                    ? "Backlog decreased"
                    : "No net change"
                }
                className={
                  netChange > 0
                    ? "metric-warning"
                    : ""
                }
              />
            </div>

            <h3 className="executive-subheading">
              Daily Backlog Trend
            </h3>

            <div className="executive-chart-legend">
              <span>
                <i className="legend-created" /> Created
              </span>

              <span>
                <i className="legend-resolved" /> Resolved
              </span>

              <span>
                <i className="legend-backlog" /> Backlog
              </span>
            </div>

            {dailyTrend.length === 0 ? (
              <div className="executive-empty">
                No backlog trend data available for this date range.
              </div>
            ) : (
              <div
                className="executive-backlog-chart executive-backlog-chart-compact"
                style={{
                  maxHeight: "240px",
                  overflowY: "auto",
                  overflowX: "hidden",
                  paddingRight: "8px",
                  overscrollBehaviorY: "contain",
                  WebkitOverflowScrolling: "touch",
                }}
              >
                {dailyTrend.map((item) => (
                  <div
                    className="executive-backlog-row"
                    key={item.date}
                  >
                    <span className="executive-backlog-date">
                      {formatDate(item.date)}
                    </span>

                    <div className="executive-backlog-bars">

                      {/* CREATED */}

                      <div className="executive-backlog-bar-line">
                        <div
                          className="executive-bar created-bar"
                          style={{
                            width: `${
                              ((Number(item.created) || 0) /
                                maxBacklogTrend) *
                              100
                            }%`,
                          }}
                        />

                        <span>
                          {formatNumber(item.created)}
                        </span>
                      </div>

                      {/* RESOLVED */}

                      <div className="executive-backlog-bar-line">
                        <div
                          className="executive-bar resolved-bar"
                          style={{
                            width: `${
                              ((Number(item.resolved) || 0) /
                                maxBacklogTrend) *
                              100
                            }%`,
                          }}
                        />

                        <span>
                          {formatNumber(item.resolved)}
                        </span>
                      </div>

                      {/* BACKLOG */}

                      <div className="executive-backlog-bar-line">
                        <div
                          className="executive-bar backlog-bar"
                          style={{
                            width: `${
                              ((Number(item.backlog) || 0) /
                                maxBacklogTrend) *
                              100
                            }%`,
                          }}
                        />

                        <span>
                          {formatNumber(item.backlog)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="executive-empty">
            Backlog analysis data is not available.
          </div>
        )}
      </Section>

      {/* ==================================================
          REOPENED TICKETS ANALYSIS
      ================================================== */}

      <Section
        title="Reopened Tickets Analysis"
        description="Tickets moved back into an active status after being resolved or closed."
      >
        {reopenedLoading && !reopenedData ? (
          <div className="executive-empty">
            Loading reopened tickets analysis...
          </div>
        ) : reopenedError && !reopenedData ? (
          <div className="executive-inline-error">
            {reopenedError}
            <button onClick={loadReopenedTickets}>Retry</button>
          </div>
        ) : reopenedData ? (
          <>
            {reopenedError && (
              <div className="executive-inline-error">
                {reopenedError}
              </div>
            )}

            <div className="executive-metrics-grid">
              <MetricCard
                title="Reopened Tickets"
                value={totalReopenedTickets}
                description="Distinct tickets reopened in the period"
              />
              <MetricCard
                title="Reopening Events"
                value={totalReopenedEvents}
                description="Total resolved-to-active transitions"
              />
              <MetricCard
                title="Resolved Tickets"
                value={totalResolvedTickets}
                description="Resolved or closed in the selected period"
              />
              <MetricCard
                title="Reopening Rate"
                value={formatPercentage(reopeningRate)}
                description="Reopened tickets ÷ tickets resolved in period"
              />
            </div>

            <p className="executive-filter-note">
              The reopening rate uses tickets resolved or closed within the selected
              date range as its denominator. Tickets resolved before the selected
              period and reopened during it are included in reopened counts, but not
              in that denominator.
            </p>

            <h3 className="executive-subheading">
              Reopened Ticket Details
            </h3>

            {reopenedTickets.length === 0 ? (
              <div className="executive-empty">
                No reopened tickets found for this date range.
              </div>
            ) : (
              <div className="executive-table-wrapper">
                <table className="executive-table">
                  <thead>
                    <tr>
                      <th>Ticket Number</th>
                      <th>Title</th>
                      <th>Team</th>
                      <th>Priority</th>
                      <th>Previous Status</th>
                      <th>New Status</th>
                      <th>Reopened At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reopenedTickets.map((ticket, index) => (
                      <tr key={`${ticket.ticketId || ticket.id || ticket.ticketNumber || "reopened"}-${ticket.reopenedAt || index}-${index}`}>
                        <td>{ticket.ticketNumber || "-"}</td>
                        <td>{ticket.title || "-"}</td>
                        <td>{ticket.team || ticket.assignedTeam?.name || "-"}</td>
                        <td>{ticket.priority || "-"}</td>
                        <td>{String(ticket.previousStatus || "-").replaceAll("_", " ")}</td>
                        <td>{String(ticket.newStatus || "-").replaceAll("_", " ")}</td>
                        <td>{formatDate(ticket.reopenedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reopenedDailyTrend.length > 0 && (
              <>
                <h3 className="executive-subheading">
                  Daily Reopening Events
                </h3>
                <div
                  className="executive-aging-list executive-reopening-events-scroll"
                  style={{
                    maxHeight: "280px",
                    overflowY: "auto",
                    overflowX: "hidden",
                    paddingRight: "8px",
                    overscrollBehaviorY: "contain",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  {reopenedDailyTrend.map((item, index) => {
                    const count = Number(item.count ?? item.events ?? item.reopened) || 0;
                    const maxCount = Math.max(
                      1,
                      ...reopenedDailyTrend.map((entry) =>
                        Number(entry.count ?? entry.events ?? entry.reopened) || 0
                      )
                    );
                    const day = item.date || item.day;
                    return (
                      <div className="executive-aging-row" key={`${day || "day"}-${index}`}>
                        <span className="executive-aging-label">
                          {formatDate(day)}
                        </span>
                        <div className="executive-aging-bar-track">
                          <div
                            className="executive-aging-bar-fill"
                            style={{ width: `${(count / maxCount) * 100}%` }}
                          />
                        </div>
                        <strong>{formatNumber(count)}</strong>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="executive-empty">
            Reopened tickets data is not available.
          </div>
        )}
      </Section>

      {/* ==================================================
    TIME IN STATUS ANALYSIS
================================================== */}

<Section
  title="Time in Status Analysis"
  description="Understand how much time tickets spend in each workflow status."
>
  {timeInStatusLoading && !timeInStatusData ? (
    <div className="executive-empty">
      Loading time-in-status analysis...
    </div>
  ) : timeInStatusError && !timeInStatusData ? (
    <div className="executive-inline-error">
      {timeInStatusError}
      <button onClick={loadTimeInStatus}>
        Retry
      </button>
    </div>
  ) : timeInStatusData ? (
    <>
      {timeInStatusError && (
        <div className="executive-inline-error">
          {timeInStatusError}
        </div>
      )}

      <div className="executive-metrics-grid">
        <MetricCard
          title="Tickets Analysed"
          value={timeStatusTotalTickets}
          description="Tickets included in this analysis"
        />

        <MetricCard
          title="Statuses Tracked"
          value={statusSummary.length}
          description="Workflow status categories"
        />
      </div>

      <h3 className="executive-subheading">
        Time Spent by Status
      </h3>

      {statusSummary.length === 0 ? (
        <div className="executive-empty">
          No status duration data available.
        </div>
      ) : (
        <div className="executive-status-duration-list">
          {statusSummary.map((item) => {
            const totalDays = Number(item.totalDays) || 0;
            const averageDays = Number(item.averageDays) || 0;

            return (
              <div
                className="executive-status-duration-row"
                key={item.status}
              >
                <div className="executive-status-duration-heading">
                  <strong>
                    {String(item.status).replaceAll("_", " ")}
                  </strong>

                  <span>
                    {formatNumber(item.ticketCount)} tickets
                  </span>
                </div>

                <div className="executive-aging-bar-track">
                  <div
                    className="executive-aging-bar-fill status-duration-fill"
                    style={{
                      width: `${(totalDays / maxStatusDays) * 100}%`,
                    }}
                  />
                </div>

                <div className="executive-status-duration-values">
                  <span>
                    Total: {totalDays.toFixed(2)} days
                  </span>

                  <span>
                    Average: {averageDays.toFixed(2)} days
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h3 className="executive-subheading">
        Ticket-wise Status Duration
      </h3>

      {timeStatusTickets.length === 0 ? (
        <div className="executive-empty">
          No ticket-level status duration data available.
        </div>
      ) : (
        <div
          className="executive-table-wrapper"
          style={{
            maxHeight: "350px",
            overflowY: "auto",
            overflowX: "auto",
            overscrollBehaviorY: "contain",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <table className="executive-table">
            <thead>
              <tr>
                <th>Ticket Number</th>
                <th>Title</th>
                <th>Team</th>
                <th>Priority</th>
                <th>Current Status</th>
                <th>Total Days</th>
                <th>Longest Status</th>
                <th>Longest Duration</th>
              </tr>
            </thead>

            <tbody>
              {timeStatusTickets.map((ticket) => (
                <tr key={ticket.ticketId}>
                  <td>{ticket.ticketNumber || "-"}</td>
                  <td>{ticket.title || "-"}</td>
                  <td>{ticket.team || "-"}</td>
                  <td>{ticket.priority || "-"}</td>

                  <td>
                    {String(ticket.currentStatus || "-").replaceAll("_", " ")}
                  </td>

                  <td>
                    {Number(ticket.totalDays || 0).toFixed(2)}
                  </td>

                  <td>
                    {String(ticket.longestStatus || "-").replaceAll("_", " ")}
                  </td>

                  <td>
                    <strong>
                      {Number(ticket.longestStatusDays || 0).toFixed(2)} days
                    </strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  ) : (
    <div className="executive-empty">
      Time-in-status data is not available.
    </div>
  )}
</Section>

      {/* ==================================================
          TICKET LIFECYCLE
      ================================================== */}

      <Section
        title="Ticket Lifecycle"
        description="Daily ticket creation and resolution trends."
      >
        {ticketTrend.length === 0 ? (
          <div className="executive-empty">
            No ticket trend data available for this date range.
          </div>
        ) : (
          <div className="executive-trend-list">
            <div className="executive-chart-legend">
              <span>
                <i className="legend-created" /> Created
              </span>

              <span>
                <i className="legend-resolved" /> Resolved
              </span>
            </div>

            {ticketTrend.map((item) => (
              <div
                className="executive-trend-row"
                key={item.day}
              >
                <span className="executive-trend-date">
                  {item.day}
                </span>

                <div className="executive-trend-bars">
                  <div className="executive-bar-line">
                    <div
                      className="executive-bar created-bar"
                      style={{
                        width: `${
                          (item.created / maxTrend) * 100
                        }%`,
                      }}
                    />

                    <span>
                      {formatNumber(item.created)}
                    </span>
                  </div>

                  <div className="executive-bar-line">
                    <div
                      className="executive-bar resolved-bar"
                      style={{
                        width: `${
                          (item.resolved / maxTrend) * 100
                        }%`,
                      }}
                    />

                    <span>
                      {formatNumber(item.resolved)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ==================================================
          TEAM PERFORMANCE
      ================================================== */}

      <Section
        title="Team Performance"
        description="Current active ticket workload and critical/overdue tickets by team."
      >
        {teamPerformance.length === 0 ? (
          <div className="executive-empty">
            No active team workload found.
          </div>
        ) : (
          <div className="executive-table-wrapper">
            <table className="executive-table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Active Tickets</th>
                  <th>Overdue Tickets</th>
                  <th>Critical Tickets</th>
                  <th>Workload</th>
                </tr>
              </thead>

              <tbody>
                {teamPerformance.map((team) => (
                  <tr key={team.teamId}>
                    <td>{team.team}</td>

                    <td>
                      {formatNumber(team.activeTickets)}
                    </td>

                    <td>
                      <span
                        className={
                          team.overdueTickets > 0
                            ? "executive-status-danger"
                            : ""
                        }
                      >
                        {formatNumber(team.overdueTickets)}
                      </span>
                    </td>

                    <td>
                      {formatNumber(team.criticalTickets)}
                    </td>

                    <td>
                      <div className="executive-workload">
                        <div
                          className="executive-workload-fill"
                          style={{
                            width: `${
                              (team.activeTickets /
                                maxTeamTickets) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* ==================================================
          GRIEVANCE ANALYTICS
      ================================================== */}

      <Section
        title="Grievance Analytics"
        description="Grievance volume grouped by current status."
      >
        <div className="executive-grievance-summary">
          <div className="executive-grievance-total">
            <span>Total Grievances</span>

            <strong>
              {formatNumber(grievanceAnalytics.total)}
            </strong>
          </div>

          <div className="executive-status-grid">
            {(grievanceAnalytics.byStatus || []).map((item) => (
              <div
                className="executive-status-card"
                key={item.status}
              >
                <span>
                  {item.status.replaceAll("_", " ")}
                </span>

                <strong>
                  {formatNumber(item.count)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {(!grievanceAnalytics.byStatus ||
          grievanceAnalytics.byStatus.length === 0) && (
          <div className="executive-empty">
            No grievances found for this date range.
          </div>
        )}
      </Section>

      {/* ==================================================
          AUDIT & SECURITY ANALYTICS
      ================================================== */}

      <Section
        title="Audit & Security Analytics"
        description="Login activity and recorded system actions."
      >
        <div className="executive-metrics-grid executive-security-metrics">
          <MetricCard
            title="Total Audit Events"
            value={securityAnalytics.totalAuditEvents}
          />

          <MetricCard
            title="Login Events"
            value={securityAnalytics.loginEvents}
          />
        </div>

        <h3 className="executive-subheading">
          Action Breakdown
        </h3>

        {(!securityAnalytics.actionBreakdown ||
          securityAnalytics.actionBreakdown.length === 0) ? (
          <div className="executive-empty">
            No audit activity found for this date range.
          </div>
        ) : (
          <div className="executive-table-wrapper">
            <table className="executive-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Event Count</th>
                </tr>
              </thead>

              <tbody>
                {securityAnalytics.actionBreakdown.map((item) => (
                  <tr key={item.action}>
                    <td>{item.action}</td>

                    <td>
                      {formatNumber(item.count)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}

export default ExecutiveDashboard;
