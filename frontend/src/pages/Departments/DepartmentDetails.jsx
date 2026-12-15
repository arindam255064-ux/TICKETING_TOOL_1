import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Grid,
  IconButton,
  Tooltip,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import PeopleRoundedIcon from "@mui/icons-material/PeopleRounded";

import toast from "react-hot-toast";

import {
  getDepartment,
} from "../../api/department.api";


export default function DepartmentDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    loadDepartment();

  }, [id]);


  async function loadDepartment() {

    try {

      setLoading(true);

      const data = await getDepartment(id);

      console.log(
        "DEPARTMENT DETAILS:",
        data
      );

      setDepartment(data);

    } catch (error) {

      console.error(
        "Unable to load department:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "Unable to load department"
      );

    } finally {

      setLoading(false);

    }

  }


  if (loading) {

    return (
      <Box
        sx={{
          minHeight: 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );

  }


  if (!department) {

    return (
      <Box
        sx={{
          p: 4,
          textAlign: "center",
        }}
      >

        <Typography
          variant="h6"
          fontWeight={700}
        >
          Department not found
        </Typography>

        <Button
          startIcon={
            <ArrowBackRoundedIcon />
          }
          sx={{
            mt: 2,
          }}
          onClick={() =>
            navigate("/departments")
          }
        >
          Back to Departments
        </Button>

      </Box>
    );

  }


  const users =
    Array.isArray(department.users)
      ? department.users
      : [];


  const teams =
    Array.isArray(department.teams)
      ? department.teams
      : [];


  const userCount =
    department._count?.users ??
    users.length;


  const teamCount =
    department._count?.teams ??
    teams.length;


  return (

    <Box>

      {/* ==================================================
          BACK BUTTON
          ================================================== */}

      <Button
        startIcon={
          <ArrowBackRoundedIcon />
        }
        onClick={() =>
          navigate("/departments")
        }
        sx={{
          mb: 2,
        }}
      >
        Back to Departments
      </Button>


      {/* ==================================================
          HEADER
          ================================================== */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >

            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                backgroundColor: "#E8F1FC",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >

              <BusinessRoundedIcon
                sx={{
                  color: "#0066B3",
                  fontSize: 30,
                }}
              />

            </Box>


            <Box>

              <Typography
                variant="h4"
                fontWeight={700}
              >
                {department.name}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 0.5,
                }}
              >
                Department Details
              </Typography>

            </Box>

          </Box>


          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >

            <Chip
              label={
                department.active
                  ? "ACTIVE"
                  : "INACTIVE"
              }
              color={
                department.active
                  ? "success"
                  : "default"
              }
              sx={{
                fontWeight: 700,
              }}
            />


            <Tooltip title="Edit Department">

              <IconButton
                onClick={() =>
                  navigate(
                    `/departments/${id}/edit`
                  )
                }
                sx={{
                  backgroundColor: "#1976D2",
                  color: "#fff",

                  "&:hover": {
                    backgroundColor: "#1565C0",
                  },
                }}
              >

                <EditRoundedIcon />

              </IconButton>

            </Tooltip>

          </Box>

        </Box>

      </Paper>


      {/* ==================================================
          BASIC INFORMATION
          ================================================== */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >

        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            mb: 2,
          }}
        >
          Department Information
        </Typography>


        <Divider
          sx={{
            mb: 3,
          }}
        />


        <Grid
          container
          spacing={3}
        >

          <Grid
            item
            xs={12}
            md={8}
          >

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 0.5,
              }}
            >
              Description
            </Typography>

            <Typography
              variant="body1"
              fontWeight={500}
            >
              {department.description ||
                "No description available"}
            </Typography>

          </Grid>


          <Grid
            item
            xs={12}
            md={2}
          >

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 0.5,
              }}
            >
              Users
            </Typography>

            <Typography
              variant="h5"
              fontWeight={700}
              color="primary"
            >
              {userCount}
            </Typography>

          </Grid>


          <Grid
            item
            xs={12}
            md={2}
          >

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 0.5,
              }}
            >
              Teams
            </Typography>

            <Typography
              variant="h5"
              fontWeight={700}
              color="primary"
            >
              {teamCount}
            </Typography>

          </Grid>

        </Grid>

      </Paper>


      {/* ==================================================
          USERS
          ================================================== */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 2,
          }}
        >

          <PeopleRoundedIcon
            sx={{
              color: "#0066B3",
            }}
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Users
          </Typography>

          <Chip
            label={userCount}
            size="small"
            sx={{
              ml: 1,
              fontWeight: 700,
            }}
          />

        </Box>


        <Divider
          sx={{
            mb: 2,
          }}
        />


        {users.length === 0 ? (

          <Typography
            color="text.secondary"
          >
            No users are assigned to this department.
          </Typography>

        ) : (

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >

            {users.map((user) => (

              <Box
                key={user.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: "#F8FAFC",
                }}
              >

                <Box>

                  <Typography
                    fontWeight={600}
                  >
                    {user.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {user.email}
                  </Typography>

                </Box>

              </Box>

            ))}

          </Box>

        )}

      </Paper>


      {/* ==================================================
          TEAMS
          ================================================== */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 2,
          }}
        >

          <GroupsRoundedIcon
            sx={{
              color: "#0066B3",
            }}
          />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Teams
          </Typography>

          <Chip
            label={teamCount}
            size="small"
            sx={{
              ml: 1,
              fontWeight: 700,
            }}
          />

        </Box>


        <Divider
          sx={{
            mb: 2,
          }}
        />


        {teams.length === 0 ? (

          <Typography
            color="text.secondary"
          >
            No teams are assigned to this department.
          </Typography>

        ) : (

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >

            {teams.map((team) => (

              <Box
                key={team.id}
                onClick={() =>
                  navigate(`/teams/${team.id}`)
                }
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 1.5,
                  borderRadius: 2,
                  cursor: "pointer",
                  backgroundColor: "#F8FAFC",

                  "&:hover": {
                    backgroundColor: "#EEF6FF",
                  },
                }}
              >

                <Typography
                  fontWeight={600}
                  sx={{
                    color: "#0066B3",
                  }}
                >
                  {team.name}
                </Typography>


                <Chip
                  label={
                    team.active
                      ? "ACTIVE"
                      : "INACTIVE"
                  }
                  size="small"
                  color={
                    team.active
                      ? "success"
                      : "default"
                  }
                  sx={{
                    fontWeight: 700,
                  }}
                />

              </Box>

            ))}

          </Box>

        )}

      </Paper>

    </Box>

  );

}