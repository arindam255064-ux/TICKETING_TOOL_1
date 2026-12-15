
import axios from "./axios";

// Get grievances
export async function getGrievances() {
  const { data } = await axios.get("/grievances");
  return data;
}

// Submit a new grievance
export async function createGrievance(payload) {
  const { data } = await axios.post(
    "/grievances",
    payload
  );

  return data;
}

// Get grievance details
export async function getGrievance(id) {
  const { data } = await axios.get(
    `/grievances/${id}`
  );

  return data;
}

// Reply to a grievance
export async function addGrievanceMessage(id, payload) {
  const { data } = await axios.post(
    `/grievances/${id}/messages`,
    payload
  );

  return data;
}

// Update grievance status (Admin/Super Admin)
export async function updateGrievanceStatus(id, payload) {
  const { data } = await axios.patch(
    `/grievances/${id}/status`,
    payload
  );

  return data;
}

// Assign grievance (Admin/Super Admin)
export async function assignGrievance(id, payload) {
  const { data } = await axios.patch(
    `/grievances/${id}/assign`,
    payload
  );

  return data;
}
