import teamRepository from "../repositories/team.repository.js";
import { audit } from "./audit.service.js";

class TeamService {

  async createTeam(data, currentUser) {

    const {
      name,
      description,
      departmentId,
    } = data;

    if (!name?.trim()) {
      throw new Error("Team name is required");
    }

    const existing =
      await teamRepository.findByName(name.trim());

    if (existing) {
      throw new Error("Team already exists");
    }

    const team =
      await teamRepository.create({

        name: name.trim(),

        description:
          description?.trim() || null,

        department:
          departmentId
            ? {
                connect: {
                  id: departmentId,
                },
              }
            : undefined,

      });

    await audit(

      currentUser.id,

      "CREATE_TEAM",

      "TEAM",

      team.id,

      {
        teamName: team.name,
      }

    );

    return team;

  }

  async getAllTeams() {
  return teamRepository.getAllForAdmin();
}


async getTeamDetails(id) {

  const team =
    await teamRepository.getTeamDetails(id);

  if (!team) {
    throw new Error("Team not found");
  }

  return team;

}

async updateTeam(id, body, currentUser) {

  const {
    name,
    description,
    departmentId,
  } = body;

  if (!name?.trim()) {
    throw new Error("Team name is required");
  }

  const team =
    await teamRepository.findById(id);

  if (!team) {
    throw new Error("Team not found");
  }

  const duplicate =
    await teamRepository.findByName(name.trim());

  if (
    duplicate &&
    duplicate.id !== id
  ) {
    throw new Error("Team name already exists");
  }

  const updated =
    await teamRepository.updateTeam(id, {

      name: name.trim(),

      description:
        description?.trim() || null,

      department:
        departmentId
          ? {
              connect: {
                id: departmentId,
              },
            }
          : {
              disconnect: true,
            },

    });

  await audit(
    currentUser.id,
    "UPDATE_TEAM",
    "TEAM",
    id,
    {
      oldName: team.name,
      newName: updated.name,
    }
  );

  return updated;

}

async deactivateTeam(id, currentUser) {

  const team =
    await teamRepository.findById(id);

  if (!team) {
    throw new Error("Team not found");
  }

  if (!team.active) {
    throw new Error("Team is already inactive");
  }

  await teamRepository.deactivate(id);

  await audit(
    currentUser.id,
    "DEACTIVATE_TEAM",
    "TEAM",
    id,
    {
      teamName: team.name,
    }
  );

}

async activateTeam(id, currentUser) {

  const team =
    await teamRepository.findById(id);

  if (!team) {
    throw new Error("Team not found");
  }

  if (team.active) {
    throw new Error("Team is already active");
  }

  const updated =
    await teamRepository.activate(id);

  await audit(
    currentUser.id,
    "ACTIVATE_TEAM",
    "TEAM",
    id,
    {
      teamName: team.name,
    }
  );

  return updated;
}

}

export default new TeamService();