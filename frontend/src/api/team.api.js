import api from "./axios";

export const getTeams = async () => {
  const { data } = await api.get("/teams/admin");
  return data;
};

export const createTeam = async (payload) => {
  const { data } = await api.post("/teams", payload);
  return data;
};

export const updateTeam = async (id, payload) => {
  const { data } = await api.patch(`/teams/${id}`, payload);
  return data;
};

export const deactivateTeam = async (id) => {
  const { data } = await api.delete(
    `/teams/${id}`
  );

  return data;
};

export const getTeam = async (id) => {
  const { data } = await api.get(`/teams/${id}`);
  return data;
};

export const activateTeam = async (id) => {
  const { data } = await api.patch(
    `/teams/${id}/activate`
  );

  return data;
};

export const getAvailableUsers = async (teamId) => {
  const { data } = await api.get(
    `/admin/teams/${teamId}/available-users`
  );

  return data;
};


export const addTeamMember = async (
  teamId,
  userId
) => {
  const { data } = await api.patch(
    `/admin/teams/${teamId}/members`,
    {
      userId,
      teamId,
    }
  );

  return data;
};


export const removeTeamMember = async (
  teamId,
  userId
) => {
  const { data } = await api.delete(
    `/admin/teams/${teamId}/members/${userId}`
  );

  return data;
};