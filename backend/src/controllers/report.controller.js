import reportService from "../services/report.service.js";

export const getReports = async (req, res) => {

  try {

    const reports =
      await reportService.getReports();

    return res.json(reports);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Unable to load reports",
    });

  }

};

export const getSlaReport = async (req, res) => {

  try {

    const report =
      await reportService.getSlaReport();

    return res.json(report);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message:
        "Unable to load SLA report",
    });

  }

};