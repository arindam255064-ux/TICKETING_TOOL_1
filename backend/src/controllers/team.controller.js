import teamRepository from "../repositories/team.repository.js";
import teamService from "../services/team.service.js";

export const getTeams = async (req, res) => {
  try {
    const teams = await teamRepository.findAll();
    return res.json(teams);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Unable to load teams",
    });
  }
};

export const createTeam = async (req, res) => {
  try {
    const team = await teamService.createTeam(
      req.body,
      req.user
    );

    return res.status(201).json({
      message: "Team created successfully",
      team,
    });
  } catch (error) {
    console.error(error);

    return res.status(400).json({
      message: error.message,
    });
  }
};


export const getAllTeams = async (req, res) => {

  try {

    const teams =
      await teamService.getAllTeams();

    return res.json(teams);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load teams",
    });

  }
};

export const getTeamDetails = async (req, res) => {

  try {

    const team =
      await teamService.getTeamDetails(
        req.params.id
      );

    return res.json(team);

  } catch (error) {

    console.error(error);

    return res.status(
      error.message === "Team not found"
        ? 404
        : 500
    ).json({
      message: error.message,
    });

  } 

};

export const updateTeam = async (req, res) => {

  try {

    const team =
      await teamService.updateTeam(
        req.params.id,
        req.body,
        req.user
      );

    return res.json({
      message: "Team updated successfully",
      team,
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};

export const deactivateTeam = async (req, res) => {

  try {

    await teamService.deactivateTeam(
      req.params.id,
      req.user
    );

    return res.json({
      message: "Team deactivated successfully",
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};


export const activateTeam = async (req, res) => {

  try {

    const team =
      await teamService.activateTeam(
        req.params.id,
        req.user
      );

    return res.json({
      message: "Team activated successfully",
      team,
    });

  } catch (error) {

    console.error(error);

    return res.status(400).json({
      message: error.message,
    });

  }

};