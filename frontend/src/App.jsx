import {
  useCallback,
  useEffect,
  useState
} from "react";

import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useParams
} from "react-router-dom";

import { api } from "./api";
import AttachmentPanel
from "./components/AttachmentPanel";

import TicketFilters from "./components/TicketFilters";
import Reports
from "./pages/Reports";

import ActivityTimeline
from
"./components/ActivityTimeline";


import NotificationBell
  from "./components/NotificationBell";

/*
|--------------------------------------------------------------------------
| Local Storage
|--------------------------------------------------------------------------
*/

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user")
    );
  } catch {
    return null;
  }
}

/*
|--------------------------------------------------------------------------
| Date and Timer Helpers
|--------------------------------------------------------------------------
*/

function parseDatabaseDate(dateValue) {
  if (!dateValue) {
    return null;
  }

  /*
   * JavaScript can directly understand values such as:
   * 2026-07-15T17:30:00.000Z
   */
  if (
    dateValue.endsWith("Z") ||
    dateValue.includes("+")
  ) {
    return new Date(dateValue);
  }

  /*
   * SQLite CURRENT_TIMESTAMP normally returns:
   * 2026-07-15 17:30:00
   *
   * Convert it to ISO UTC format.
   */
  return new Date(
    `${dateValue.replace(" ", "T")}Z`
  );
}

function formatDateTime(dateValue) {
  const parsedDate =
    parseDatabaseDate(dateValue);

  if (
    !parsedDate ||
    Number.isNaN(parsedDate.getTime())
  ) {
    return "-";
  }

  return parsedDate.toLocaleString();
}

function formatDuration(milliseconds) {
  const totalSeconds = Math.max(
    0,
    Math.floor(milliseconds / 1000)
  );

  const hours = Math.floor(
    totalSeconds / 3600
  );

  const minutes = Math.floor(
    (totalSeconds % 3600) / 60
  );

  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0")
  ].join(":");
}

/*
|--------------------------------------------------------------------------
| Ticket Response Timer
|--------------------------------------------------------------------------
*/

function TicketResponseTimer({ ticket }) {
  const [currentTime, setCurrentTime] =
    useState(Date.now());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  /*
   * Team has already performed its first action.
   */
  if (ticket.first_response_at) {
    return (
      <aside className="timer-box timer-responded">
        <strong>
          Concerned team responded
        </strong>

        <span>
          First response received at:
        </span>

        <b>
          {formatDateTime(
            ticket.first_response_at
          )}
        </b>
      </aside>
    );
  }

  /*
   * Backend has already escalated the ticket.
   */
  if (ticket.escalated_at) {
    const escalatedDate =
      parseDatabaseDate(
        ticket.escalated_at
      );

    const elapsedTime =
      escalatedDate &&
      !Number.isNaN(
        escalatedDate.getTime()
      )
        ? currentTime -
          escalatedDate.getTime()
        : 0;

    return (
      <aside className="timer-box timer-escalated">
        <strong>
          Ticket escalated
        </strong>

        <p>
          {ticket.escalation_message ||
            "No reaction from the concerned team regarding this issue. Escalation forwarded to the authority."}
        </p>

        <span>
          Time since escalation:
        </span>

        <b>
          {formatDuration(elapsedTime)}
        </b>
      </aside>
    );
  }

  /*
   * Older tickets may not contain an escalation deadline.
   */
  if (!ticket.escalation_due_at) {
    return (
      <aside className="timer-box timer-warning">
        <strong>
          Response timer unavailable
        </strong>

        <span>
          This ticket was created before the
          response timer was enabled.
        </span>
      </aside>
    );
  }

  const deadlineDate =
    parseDatabaseDate(
      ticket.escalation_due_at
    );

  const remainingTime =
    deadlineDate &&
    !Number.isNaN(
      deadlineDate.getTime()
    )
      ? deadlineDate.getTime() -
        currentTime
      : 0;

  /*
   * Countdown has ended but the backend checker
   * has not yet changed escalated_at.
   */
  if (remainingTime <= 0) {
    return (
      <aside className="timer-box timer-warning">
        <strong>
          Response deadline exceeded
        </strong>

        <p>
          No concerned-team response has been
          received.
        </p>

        <span>
          Waiting for backend escalation
          processing.
        </span>
      </aside>
    );
  }

  return (
    <aside className="timer-box timer-running">
      <strong>
        Concerned-team response timer
      </strong>

      <span>
        Time remaining:
      </span>

      <b className="timer-value">
        {formatDuration(remainingTime)}
      </b>

      <small>
        The team must add a comment or change
        the ticket status before the timer
        expires.
      </small>
    </aside>
  );
}

/*
|--------------------------------------------------------------------------
| Main Application
|--------------------------------------------------------------------------
*/

export default function App() {
  const [user, setUser] = useState(
    getSavedUser()
  );

  if (!user) {
    return (
      <Login setUser={setUser} />
    );
  }

  const isAdmin =
    user.role === "ADMIN" ||
    user.role === "SUPER_ADMIN";

  return (
    <>
      <header>
        <div>
          <b>DCB Service Desk</b>

          <small>
            Internal Ticket Management
          </small>
        </div>

        <nav>
          <Link to="/">
            Dashboard
          </Link>
          
          <Link to="/tickets">
            Tickets
          </Link>

          {isAdmin && (
            <Link to="/reports">
                Reports
            </Link>
            )}

          {user.role !== "TEAM" && (
            <Link to="/raise">
              Raise Ticket
            </Link>
          )}

          {isAdmin && (
            <Link to="/accounts">
              Manage Accounts
            </Link>
          )}

          {user.role === "SUPER_ADMIN" && (
            <Link to="/super-admin">
                Administration
            </Link>
            )}

            <NotificationBell />

          <span>
            {user.name} · {user.role}
          </span>

          <button
            type="button"
            className="secondary"
            onClick={() => {
              localStorage.clear();
              setUser(null);
            }}
          >
            Logout
          </button>
        </nav>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={<Dashboard />}
          />

          <Route
            path="/tickets"
            element={<Tickets />}
          />

        <Route
        path="/reports"
        element={
            isAdmin ? (
            <Reports />
            ) : (
            <Navigate to="/" />
            )
        }
        />

          <Route
            path="/tickets/:id"
            element={
              <Details user={user} />
            }
          />
          



          <Route
            path="/raise"
            element={
              user.role !== "TEAM" ? (
                <Raise />
              ) : (
                <Navigate to="/" />
              )
            }
          />

          <Route
            path="/accounts"
            element={
              isAdmin ? (
                <CreateAccount />
              ) : (
                <Navigate to="/" />
              )
            }
          />

          <Route
            path="/super-admin"
            element={
                user.role === "SUPER_ADMIN"
                ? (
                    <SuperAdminPanel
                        currentUser={user}
                    />
                    )
                : (
                    <Navigate to="/" />
                    )
            }
            />

          <Route
            path="*"
            element={
              <Navigate to="/" />
            }
          />
        </Routes>
      </main>
    </>
  );
}

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

function Login({ setUser }) {
  const [form, setForm] = useState({
    email: "user@dcbbank.local",
    password: "User@123"
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitLogin(event) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const response = await api.post(
        "/auth/login",
        form
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      setUser(response.data.user);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Login failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <div className="card">
        <div className="login-left">
          <img
            className="ticket-image"
            src="/ticketing-illustration.png"
            alt="Ticket management"
          />

          <h1>
            DCB Service Desk
          </h1>

          <p>
            Raise requests, track ticket progress
            and collaborate with concerned teams
            efficiently.
          </p>
        </div>

        <form
          className="login-right"
          onSubmit={submitLogin}
        >
          <div className="logo">
            DCB
          </div>

          <h2>
            Service Desk Login
          </h2>

          {error && (
            <p className="error">
              {error}
            </p>
          )}

          <label>
            Email

            <input
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm({
                  ...form,
                  email: event.target.value
                })
              }
              required
            />
          </label>

          <label>
            Password

            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm({
                  ...form,
                  password: event.target.value
                })
              }
              required
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Signing in..."
              : "Sign in"}
          </button>

          <p className="hint">
            User: user@dcbbank.local / User@123
            <br />

            Admin: admin@dcbbank.local / Admin@123
            <br />

            Team: itteam@dcbbank.local / Team@123
            <br />

            Super Admin:
            superadmin@dcbbank.local /
            Super@123
          </p>
        </form>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

function Dashboard() {
  const [
    dashboard,
    setDashboard
  ] = useState({
    total: 0,
    escalated: 0,
    byStatus: []
  });

  const [error, setError] =
    useState("");

  const loadDashboard =
    useCallback(async () => {
      try {
        const response =
          await api.get(
            "/dashboard"
          );

        setDashboard(
          response.data
        );

        setError("");
      } catch (requestError) {
        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load dashboard"
        );
      }
    }, []);

  useEffect(() => {
    loadDashboard();

    const intervalId = setInterval(
      loadDashboard,
      30000
    );

    return () => {
      clearInterval(intervalId);
    };
  }, [loadDashboard]);

  const statusMap =
    Object.fromEntries(
      dashboard.byStatus.map(
        (item) => [
          item.status,
          Number(item.count)
        ]
      )
    );

  const dashboardItems = [
    [
      "Total",
      dashboard.total || 0
    ],
    [
      "Open",
      statusMap.OPEN || 0
    ],
    [
      "Assigned",
      statusMap.ASSIGNED || 0
    ],
    [
      "In progress",
      statusMap.IN_PROGRESS || 0
    ],
    [
      "On hold",
      statusMap.ON_HOLD || 0
    ],
    [
      "Resolved",
      statusMap.RESOLVED || 0
    ],
    [
      "Closed",
      statusMap.CLOSED || 0
    ],
    [
      "Escalated",
      dashboard.escalated || 0
    ]
  ];

  return (
    <>
      <h1>Dashboard</h1>

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <div className="stats">
        {dashboardItems.map(
          ([label, value]) => (
            <div
              className={
                label === "Escalated"
                  ? "stat stat-escalated"
                  : "stat"
              }
              key={label}
            >
              <span>
                {label}
              </span>

              <b>
                {value}
              </b>
            </div>
          )
        )}
      </div>

      <section className="card">
        <h2>Workflow</h2>

        <p>
          Raised → Assigned → In Progress
          → Resolved → Closed
        </p>

        <p>
          If the concerned team does not
          respond within 15 minutes, the
          ticket is automatically escalated.
        </p>
      </section>
    </>
  );
}

/*
|--------------------------------------------------------------------------
| Raise Ticket
|--------------------------------------------------------------------------
*/

function Raise() {
  const navigate = useNavigate();

  const [teams, setTeams] =
    useState([]);

  const [error, setError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [form, setForm] =
    useState({
      title: "",
      description: "",
      category: "Application",
      priority: "MEDIUM",
      teamId: ""
    });

  useEffect(() => {
    async function loadTeams() {
      try {
        const response =
          await api.get("/teams");

        setTeams(
          response.data
        );
      } catch (requestError) {
        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load concerned teams"
        );
      }
    }

    loadTeams();
  }, []);

  function updateField(event) {
    const {
      name,
      value
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function submitTicket(
    event
  ) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const response =
        await api.post(
          "/tickets",
          {
            ...form,
            teamId: Number(
              form.teamId
            )
          }
        );

      navigate(
        `/tickets/${response.data.id}`
      );
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to raise ticket"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card form">
      <h1>
        Raise a ticket
      </h1>

      <p className="warning">
        Never enter password, PIN, OTP,
        CVV, full card number or
        sensitive customer data.
      </p>

      <p className="timer-information">
        The selected concerned team must
        respond within 15 minutes.
      </p>

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <form
        onSubmit={submitTicket}
      >
        <label>
          Issue title

          <input
            name="title"
            value={form.title}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Category

          <select
            name="category"
            value={form.category}
            onChange={updateField}
          >
            <option value="Application">
              Application
            </option>

            <option value="Network">
              Network
            </option>

            <option value="Access">
              Access Management
            </option>

            <option value="Security">
              Information Security
            </option>

            <option value="Database">
              Database
            </option>

            <option value="Server">
              Server
            </option>

            <option value="Cloud">
              Cloud
            </option>

            <option value="Hardware">
              Hardware
            </option>

            <option value="Other">
              Other
            </option>
          </select>
        </label>

        <label>
          Concerned team

          <select
            name="teamId"
            value={form.teamId}
            onChange={updateField}
            required
          >
            <option value="">
              Select concerned team
            </option>

            {teams.map((team) => (
              <option
                key={team.id}
                value={team.id}
              >
                {team.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority

          <select
            name="priority"
            value={form.priority}
            onChange={updateField}
          >
            <option value="LOW">
              LOW
            </option>

            <option value="MEDIUM">
              MEDIUM
            </option>

            <option value="HIGH">
              HIGH
            </option>

            <option value="CRITICAL">
              CRITICAL
            </option>
          </select>
        </label>

        <label>
          Description

          <textarea
            name="description"
            rows="7"
            value={form.description}
            onChange={updateField}
            required
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Submitting..."
            : "Submit ticket"}
        </button>
      </form>
    </section>
  );
}

/*
|--------------------------------------------------------------------------
| Create User or Team
|--------------------------------------------------------------------------
*/

function CreateAccount() {
  const currentUser = JSON.parse(
    localStorage.getItem("user")
  );
  const [form, setForm] =
    useState({
      accountType: "USER",
      name: "",
      email: "",
      password: "",
      teamName: ""
    });

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  function updateField(event) {
    const {
      name,
      value
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function submitAccount(
    event
  ) {
    event.preventDefault();

    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        accountType:
          form.accountType,
        name: form.name,
        email: form.email,
        password: form.password,
        teamName:
          form.accountType === "TEAM"
            ? form.teamName
            : ""
      };

      const response =
        await api.post(
          "/admin/accounts",
          payload
        );

      setMessage(
        response.data.message
      );

      setForm({
        accountType: "USER",
        name: "",
        email: "",
        password: "",
        teamName: ""
      });
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to create account"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card form">
      <h1>
        Create user or team
      </h1>

      <p>
        Create user, administrator
        or concerned-team accounts.
      </p>

      {message && (
        <p className="success">
          {message}
        </p>
      )}

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <form
        onSubmit={submitAccount}
      >
        <label>
          What do you want to create?

          <select
            name="accountType"
            value={form.accountType}
            onChange={updateField}
          >
            <option value="USER">
              User
            </option>

            {
              currentUser?.role ===
                "SUPER_ADMIN" && (
                <option value="ADMIN">
                  Admin
                </option>
              )
            }

            <option value="TEAM">
              Concerned Team
            </option>
          </select>
        </label>

        {form.accountType ===
          "TEAM" && (
          <label>
            Team name

            <input
              name="teamName"
              value={form.teamName}
              onChange={updateField}
              placeholder="Example: Network Team"
              required
            />
          </label>
        )}

        <label>
          {form.accountType === "TEAM"
            ? "Team login name"
            : "User name"}

          <input
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder={
              form.accountType === "TEAM"
                ? "Example: Network Support Team"
                : "Employee name"
            }
            required
          />
        </label>

        <label>
          Login email

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={updateField}
            placeholder="example@dcbbank.local"
            required
          />
        </label>

        <label>
          Temporary password

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={updateField}
            minLength="8"
            required
          />
        </label>

        <p className="warning">
          This is a temporary local
          password. Production should use
          Active Directory, SSO and
          mandatory password change.
        </p>

        <button
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Creating..."
            : form.accountType === "TEAM"
            ? "Create Team"
            : form.accountType === "ADMIN"
            ? "Create Admin"
            : "Create User"}
        </button>
      </form>
    </section>
  );
}

/*
|--------------------------------------------------------------------------
| Ticket List
|--------------------------------------------------------------------------
*/

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [teams, setTeams] = useState([]);
  const [error, setError] = useState("");

  const loadTickets = useCallback(async () => {
    try {
      const response = await api.get("/tickets");

      setTickets(response.data);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load tickets"
      );
    }
  }, []);

  const loadTeams = useCallback(async () => {
    try {
      const response = await api.get("/teams");
      setTeams(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load teams"
      );
    }
  }, []);

  async function searchTickets(filters) {
    try {
      setError("");

      const response = await api.get(
        "/tickets/search",
        {
          params: filters
        }
      );

      setTickets(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to search tickets"
      );
    }
  }

  useEffect(() => {
    loadTickets();
    loadTeams();

    const intervalId = setInterval(
      loadTickets,
      30000
    );

    return () => {
      clearInterval(intervalId);
    };
  }, [loadTickets, loadTeams]);

  return (
    <>
      <h1>Tickets</h1>

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <TicketFilters
        teams={teams}
        onSearch={searchTickets}
      />

      <section className="card tablewrap">
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Team</th>
              <th>Raised by</th>
              <th>Response</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {tickets.length === 0 ? (
              <tr>
                <td colSpan="8">
                  No tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <Link
                      to={`/tickets/${ticket.id}`}
                    >
                      {ticket.ticket_no}
                    </Link>
                  </td>

                  <td>{ticket.title}</td>

                  <td>{ticket.priority}</td>

                  <td>
                    <span className="badge">
                      {ticket.status}
                    </span>
                  </td>

                  <td>
                    {ticket.assigned_team_name ||
                      "Unassigned"}
                  </td>

                  <td>
                    {ticket.raised_by_name}
                  </td>

                  <td>
                    {ticket.escalated_at ? (
                      <span className="badge escalation-badge">
                        ESCALATED
                      </span>
                    ) : ticket.first_response_at ? (
                      <span className="badge response-badge">
                        RESPONDED
                      </span>
                    ) : ticket.escalation_due_at ? (
                      <span className="badge timer-badge">
                        TIMER RUNNING
                      </span>
                    ) : (
                      <span className="badge">
                        NOT AVAILABLE
                      </span>
                    )}
                  </td>

                  <td>
                    {formatDateTime(
                      ticket.created_at
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}

/*
|--------------------------------------------------------------------------
| Ticket Details
|--------------------------------------------------------------------------
*/

function SuperAdminPanel({ currentUser }) {
  const [view, setView] = useState("USERS");

  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [teams, setTeams] = useState([]);

  const [editingUser, setEditingUser] =
    useState(null);

  const [editingTicket, setEditingTicket] =
    useState(null);

  const [passwordForm, setPasswordForm] =
    useState({
      userId: null,
      password: ""
    });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [
        usersResponse,
        ticketsResponse,
        teamsResponse
      ] = await Promise.all([
        api.get("/admin/users"),
        api.get("/tickets"),
        api.get("/teams")
      ]);

      setUsers(usersResponse.data);
      setTickets(ticketsResponse.data);
      setTeams(teamsResponse.data);

      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load administration data"
      );
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function saveUser(event) {
    event.preventDefault();

    try {
      setMessage("");
      setError("");

      await api.patch(
        `/admin/users/${editingUser.id}`,
        {
          name: editingUser.name,
          email: editingUser.email,
          role: editingUser.role,
          teamId:
            editingUser.role === "TEAM"
              ? Number(editingUser.team_id)
              : null,
          active: Number(editingUser.active)
        }
      );

      setMessage("User updated successfully");
      setEditingUser(null);
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update user"
      );
    }
  }

  async function deactivateUser(user) {
    const confirmed = window.confirm(
      `Deactivate ${user.name} (${user.email})?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await api.delete(
        `/admin/users/${user.id}`
      );

      setMessage("User deactivated successfully");
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to deactivate user"
      );
    }
  }

  async function resetPassword(event) {
    event.preventDefault();

    try {
      setMessage("");
      setError("");

      await api.patch(
        `/admin/users/${passwordForm.userId}/password`,
        {
          password: passwordForm.password
        }
      );

      setMessage("Password reset successfully");

      setPasswordForm({
        userId: null,
        password: ""
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to reset password"
      );
    }
  }

  async function saveTicket(event) {
    event.preventDefault();

    try {
      setMessage("");
      setError("");

      await api.patch(
        `/admin/tickets/${editingTicket.id}`,
        {
          teamId:
            Number(editingTicket.assigned_team_id),
          priority: editingTicket.priority,
          status: editingTicket.status,
          adminRemark:
            editingTicket.admin_remark || ""
        }
      );

      setMessage("Ticket updated successfully");
      setEditingTicket(null);
      await loadData();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update ticket"
      );
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>Super Admin Administration</h1>

          <p>
            Manage system accounts and all service-desk
            tickets.
          </p>
        </div>
      </div>

      {message && (
        <p className="success">{message}</p>
      )}

      {error && (
        <p className="error">{error}</p>
      )}

      <div className="admin-tabs">
        <button
          type="button"
          className={
            view === "USERS"
              ? "admin-tab active"
              : "admin-tab"
          }
          onClick={() => setView("USERS")}
        >
          Users
        </button>

        <button
          type="button"
          className={
            view === "TICKETS"
              ? "admin-tab active"
              : "admin-tab"
          }
          onClick={() => setView("TICKETS")}
        >
          Tickets
        </button>
      </div>

      {view === "USERS" && (
        <section className="card tablewrap">
          <h2>Users and Administrators</h2>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Team</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>

                  <td>{user.email}</td>

                  <td>
                    <span className="badge">
                      {user.role}
                    </span>
                  </td>

                  <td>
                    {user.team_name || "-"}
                  </td>

                  <td>
                    <span
                      className={
                        user.active
                          ? "badge response-badge"
                          : "badge escalation-badge"
                      }
                    >
                      {user.active
                        ? "ACTIVE"
                        : "INACTIVE"}
                    </span>
                  </td>

                  <td>
                    {formatDateTime(
                      user.created_at
                    )}
                  </td>

                  <td>
                    <div className="action-buttons">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingUser({
                            ...user
                          })
                        }
                      >
                        Update
                      </button>

                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          setPasswordForm({
                            userId: user.id,
                            password: ""
                          })
                        }
                      >
                        Password
                      </button>

                      {Number(user.id) !==
                        Number(currentUser.id) && (
                        <button
                          type="button"
                          className="danger-button"
                          onClick={() =>
                            deactivateUser(user)
                          }
                        >
                          Deactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {view === "TICKETS" && (
        <section className="card tablewrap">
          <h2>All Tickets</h2>

          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Title</th>
                <th>Raised By</th>
                <th>Concerned Team</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Remark</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <Link
                      to={`/tickets/${ticket.id}`}
                    >
                      {ticket.ticket_no}
                    </Link>
                  </td>

                  <td>{ticket.title}</td>

                  <td>
                    {ticket.raised_by_name}
                  </td>

                  <td>
                    {ticket.assigned_team_name ||
                      "Unassigned"}
                  </td>

                  <td>{ticket.priority}</td>

                  <td>
                    <span className="badge">
                      {ticket.status}
                    </span>
                  </td>

                  <td>
                    {ticket.admin_remark || "-"}
                  </td>

                  <td>
                    {formatDateTime(
                      ticket.created_at
                    )}
                  </td>

                  <td>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingTicket({
                          ...ticket
                        })
                      }
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {editingUser && (
        <div className="modal-backdrop">
          <form
            className="card modal-card"
            onSubmit={saveUser}
          >
            <h2>Update User</h2>

            <label>
              Name

              <input
                value={editingUser.name}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    name: event.target.value
                  })
                }
                required
              />
            </label>

            <label>
              Email

              <input
                type="email"
                value={editingUser.email}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    email: event.target.value
                  })
                }
                required
              />
            </label>

            <label>
              Role

              <select
                value={editingUser.role}
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    role: event.target.value,
                    team_id:
                      event.target.value === "TEAM"
                        ? editingUser.team_id
                        : null
                  })
                }
              >
                <option value="USER">
                  USER
                </option>

                <option value="TEAM">
                  TEAM
                </option>

                <option value="ADMIN">
                  ADMIN
                </option>

                <option value="SUPER_ADMIN">
                  SUPER_ADMIN
                </option>
              </select>
            </label>

            {editingUser.role === "TEAM" && (
              <label>
                Concerned Team

                <select
                  value={
                    editingUser.team_id || ""
                  }
                  onChange={(event) =>
                    setEditingUser({
                      ...editingUser,
                      team_id:
                        event.target.value
                    })
                  }
                  required
                >
                  <option value="">
                    Select team
                  </option>

                  {teams.map((team) => (
                    <option
                      key={team.id}
                      value={team.id}
                    >
                      {team.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label>
              Status

              <select
                value={
                  Number(editingUser.active)
                }
                onChange={(event) =>
                  setEditingUser({
                    ...editingUser,
                    active:
                      Number(
                        event.target.value
                      )
                  })
                }
              >
                <option value={1}>
                  Active
                </option>

                <option value={0}>
                  Inactive
                </option>
              </select>
            </label>

            <div className="modal-actions">
              <button type="submit">
                Save Changes
              </button>

              <button
                type="button"
                className="secondary"
                onClick={() =>
                  setEditingUser(null)
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {passwordForm.userId && (
        <div className="modal-backdrop">
          <form
            className="card modal-card"
            onSubmit={resetPassword}
          >
            <h2>Reset Password</h2>

            <label>
              New temporary password

              <input
                type="password"
                minLength="8"
                value={
                  passwordForm.password
                }
                onChange={(event) =>
                  setPasswordForm({
                    ...passwordForm,
                    password:
                      event.target.value
                  })
                }
                required
              />
            </label>

            <div className="modal-actions">
              <button type="submit">
                Reset Password
              </button>

              <button
                type="button"
                className="secondary"
                onClick={() =>
                  setPasswordForm({
                    userId: null,
                    password: ""
                  })
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {editingTicket && (
        <div className="modal-backdrop">
          <form
            className="card modal-card"
            onSubmit={saveTicket}
          >
            <h2>
              Update {editingTicket.ticket_no}
            </h2>

            <label>
              Concerned Team

              <select
                value={
                  editingTicket.assigned_team_id ||
                  ""
                }
                onChange={(event) =>
                  setEditingTicket({
                    ...editingTicket,
                    assigned_team_id:
                      event.target.value
                  })
                }
                required
              >
                <option value="">
                  Select team
                </option>

                {teams.map((team) => (
                  <option
                    key={team.id}
                    value={team.id}
                  >
                    {team.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Priority

              <select
                value={
                  editingTicket.priority
                }
                onChange={(event) =>
                  setEditingTicket({
                    ...editingTicket,
                    priority:
                      event.target.value
                  })
                }
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">
                  MEDIUM
                </option>
                <option value="HIGH">
                  HIGH
                </option>
                <option value="CRITICAL">
                  CRITICAL
                </option>
              </select>
            </label>

            <label>
              Status

              <select
                value={
                  editingTicket.status
                }
                onChange={(event) =>
                  setEditingTicket({
                    ...editingTicket,
                    status:
                      event.target.value
                  })
                }
              >
                {[
                  "OPEN",
                  "ASSIGNED",
                  "IN_PROGRESS",
                  "ON_HOLD",
                  "RESOLVED",
                  "CLOSED",
                  "REJECTED"
                ].map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Super Admin Remark

              <textarea
                rows="4"
                value={
                  editingTicket.admin_remark ||
                  ""
                }
                onChange={(event) =>
                  setEditingTicket({
                    ...editingTicket,
                    admin_remark:
                      event.target.value
                  })
                }
                placeholder="Enter review, instruction or escalation remark"
              />
            </label>

            <div className="modal-actions">
              <button type="submit">
                Update Ticket
              </button>

              <button
                type="button"
                className="secondary"
                onClick={() =>
                  setEditingTicket(null)
                }
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}






function Details({ user }) {
  const { id } = useParams();

  const [ticket, setTicket] =
    useState(null);

  const [teams, setTeams] =
    useState([]);

  const [comment, setComment] =
    useState("");

  const [internal, setInternal] =
    useState(false);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState(false);

  const canAdminister =
    user.role === "ADMIN" ||
    user.role === "SUPER_ADMIN";

  const canChangeStatus =
    canAdminister ||
    user.role === "TEAM";

  const loadTicket =
    useCallback(async () => {
      try {
        const response =
          await api.get(
            `/tickets/${id}`
          );

        setTicket(
          response.data
        );

        setError("");
      } catch (requestError) {
        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load ticket"
        );
      }
    }, [id]);

  const loadTeams =
    useCallback(async () => {
      try {
        const response =
          await api.get("/teams");

        setTeams(
          response.data
        );
      } catch {
        setTeams([]);
      }
    }, []);

  useEffect(() => {
    loadTicket();
    loadTeams();

    /*
     * Reload the ticket every 15 seconds.
     * This allows escalation information
     * created by the backend to appear
     * automatically.
     */
    const intervalId = setInterval(
      loadTicket,
      15000
    );

    return () => {
      clearInterval(intervalId);
    };
  }, [
    loadTicket,
    loadTeams
  ]);

  async function assign(teamId) {
    if (!teamId) {
      return;
    }

    setError("");
    setActionLoading(true);

    try {
      await api.patch(
        `/tickets/${id}/assign`,
        {
          teamId: Number(teamId)
        }
      );

      await loadTicket();
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to assign team"
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function updateStatus(
    status
  ) {
    setError("");
    setActionLoading(true);

    try {
      await api.patch(
        `/tickets/${id}/status`,
        {
          status
        }
      );

      await loadTicket();
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to update status"
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function addComment(
    event
  ) {
    event.preventDefault();

    setError("");
    setActionLoading(true);

    try {
      await api.post(
        `/tickets/${id}/comments`,
        {
          comment,
          internal:
            user.role === "USER"
              ? false
              : internal
        }
      );

      setComment("");
      setInternal(false);

      await loadTicket();
    } catch (requestError) {
      setError(
        requestError.response?.data
          ?.message ||
          "Unable to add comment"
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (error && !ticket) {
    return (
      <p className="error">
        {error}
      </p>
    );
  }

  if (!ticket) {
    return (
      <p>Loading...</p>
    );
  }

  return (
    <>
      <h1>
        {ticket.ticket_no}
      </h1>

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <section className="card">
        <div className="ticket-heading-row">
          <div className="ticket-main-information">
            <h2>
              {ticket.title}
            </h2>

            <p>
              {ticket.description}
            </p>
          </div>

          <TicketResponseTimer
            ticket={ticket}
          />
        </div>

        <div className="grid">
          <p>
            <b>Status:</b>{" "}
            {ticket.status}
          </p>

          <p>
            <b>Priority:</b>{" "}
            {ticket.priority}
          </p>

          <p>
            <b>Category:</b>{" "}
            {ticket.category}
          </p>

          <p>
            <b>Raised by:</b>{" "}
            {ticket.raised_by_name}
          </p>

          <p>
            <b>Team:</b>{" "}
            {ticket.assigned_team_name ||
              "Unassigned"}
          </p>

          <p>
  <b>Created:</b>{" "}
  {formatDateTime(ticket.created_at)}
</p>

{/* NEW SLA SECTION */}

<p>
  <b>Response SLA deadline:</b>{" "}
  {ticket.response_due_at
    ? formatDateTime(
        ticket.response_due_at
      )
    : "Not available"}
</p>

<p>
  <b>Resolution SLA deadline:</b>{" "}
  {ticket.resolution_due_at
    ? formatDateTime(
        ticket.resolution_due_at
      )
    : "Not available"}
</p>

<p>
  <b>Response SLA:</b>{" "}
  <span
    className={
      ticket.response_sla_breached
        ? "badge escalation-badge"
        : "badge response-badge"
    }
  >
    {ticket.response_sla_breached
      ? "BREACHED"
      : ticket.first_response_at
      ? "MET"
      : "RUNNING"}
  </span>
</p>

<p>
  <b>Resolution SLA:</b>{" "}
  <span
    className={
      ticket.resolution_sla_breached
        ? "badge escalation-badge"
        : "badge response-badge"
    }
  >
    {ticket.resolution_sla_breached
      ? "BREACHED"
      : ticket.resolved_at
      ? "MET"
      : "RUNNING"}
  </span>
</p>

{/* EXISTING ESCALATION SECTION */}

<p>
  <b>Response deadline:</b>{" "}
  {formatDateTime(
    ticket.escalation_due_at
  )}
</p>

<p>
  <b>First response:</b>{" "}
  {ticket.first_response_at
    ? formatDateTime(
        ticket.first_response_at
      )
    : "Not received"}
</p>

<p>
  <b>Escalation level:</b>{" "}
  {ticket.escalation_level || 0}
</p>

<p>
  <b>Escalated at:</b>{" "}
  {ticket.escalated_at
    ? formatDateTime(
        ticket.escalated_at
      )
    : "Not escalated"}
</p>

          {ticket.escalation_message && (
            <p className="warning">
              <b>Escalation:</b>{" "}
              {ticket.escalation_message}
            </p>
          )}
        </div>

        {canAdminister && (
          <label>
            Assign or reassign team

            <select
              value={
                ticket.assigned_team_id ||
                ""
              }
              onChange={(event) =>
                assign(
                  event.target.value
                )
              }
              disabled={actionLoading}
            >
              <option value="">
                Select team
              </option>

              {teams.map((team) => (
                <option
                  value={team.id}
                  key={team.id}
                >
                  {team.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {canChangeStatus && (
          <label>
            Change status

            <select
              value={ticket.status}
              onChange={(event) =>
                updateStatus(
                  event.target.value
                )
              }
              disabled={actionLoading}
            >
              {[
                "OPEN",
                "ASSIGNED",
                "IN_PROGRESS",
                "ON_HOLD",
                "RESOLVED",
                "CLOSED",
                "REJECTED"
              ].map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}
            </select>
          </label>
        )}

        {actionLoading && (
          <p>
            Processing action...
          </p>
        )}
      </section>

      <section className="card">
        <h2>Comments</h2>

        {ticket.comments?.length ===
          0 && (
          <p>
            No comments yet.
          </p>
        )}

        {ticket.comments?.map(
          (item) => (
            <div
              className="comment"
              key={item.id}
            >
              <b>
                {item.user_name}
              </b>{" "}

              <small>
                {item.role} ·{" "}
                {formatDateTime(
                  item.created_at
                )}

                {item.internal
                  ? " · Internal"
                  : ""}
              </small>

              <p>
                {item.comment}
              </p>
            </div>
          )
        )}

        <form
          onSubmit={addComment}
        >
          <label>
            Add comment

            <textarea
              rows="3"
              value={comment}
              onChange={(event) =>
                setComment(
                  event.target.value
                )
              }
              required
            />
          </label>

          {user.role !== "USER" && (
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={internal}
                onChange={(event) =>
                  setInternal(
                    event.target.checked
                  )
                }
              />

              Internal comment
            </label>
          )}

          <button
            type="submit"
            disabled={actionLoading}
          >
            {actionLoading
              ? "Processing..."
              : "Add comment"}
          </button>
        </form>
      </section>
    
    <ActivityTimeline
  ticketId={ticket.id}
    />


      <AttachmentPanel
  ticketId={ticket.id}
     />
    </>
  );
}