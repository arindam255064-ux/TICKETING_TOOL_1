import { useState } from "react";

export default function TicketFilters({
  teams = [],
  onSearch
}) {
  const initialFilters = {
    q: "",
    status: "",
    priority: "",
    teamId: ""
  };

  const [filters, setFilters] =
    useState(initialFilters);

  function updateField(event) {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function submitSearch(event) {
    event.preventDefault();

    if (typeof onSearch === "function") {
      onSearch(filters);
    }
  }

  function resetFilters() {
    setFilters(initialFilters);

    if (typeof onSearch === "function") {
      onSearch(initialFilters);
    }
  }

  return (
    <section className="card">
      <form
        className="ticket-filters"
        onSubmit={submitSearch}
      >
        <input
          type="text"
          name="q"
          placeholder="Search ticket no, title or description"
          value={filters.q}
          onChange={updateField}
        />

        <select
          name="status"
          value={filters.status}
          onChange={updateField}
        >
          <option value="">All Status</option>
          <option value="OPEN">OPEN</option>
          <option value="ASSIGNED">ASSIGNED</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="ON_HOLD">ON HOLD</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="CLOSED">CLOSED</option>
          <option value="REJECTED">REJECTED</option>
        </select>

        <select
          name="priority"
          value={filters.priority}
          onChange={updateField}
        >
          <option value="">All Priority</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        <select
          name="teamId"
          value={filters.teamId}
          onChange={updateField}
        >
          <option value="">All Teams</option>

          {teams.map((team) => (
            <option
              key={team.id}
              value={team.id}
            >
              {team.name}
            </option>
          ))}
        </select>

        <button type="submit">
          Search
        </button>

        <button
          type="button"
          className="secondary"
          onClick={resetFilters}
        >
          Reset
        </button>
      </form>
    </section>
  );
}