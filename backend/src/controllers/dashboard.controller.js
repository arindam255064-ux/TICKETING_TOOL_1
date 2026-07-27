import dashboardService from "../services/dashboard.service.js";

export const getDashboard = async (req, res) => {
  try {

    const dashboard =
      await dashboardService.getDashboard(
        req.user
      );

    return res.json(dashboard);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load dashboard",
    });

  }
};