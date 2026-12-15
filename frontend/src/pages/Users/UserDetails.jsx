import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Divider,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import toast from "react-hot-toast";

import {
  getUser,
  deactivateUser,
} from "../../api/user.api";


export default function UserDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    loadUser();
  }, [id]);


  async function loadUser() {

    try {

      setLoading(true);

      const data = await getUser(id);

      console.log(
        "USER DETAILS RESPONSE:",
        data
      );

      setUser(data);

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to load user"
      );

    } finally {

      setLoading(false);

    }

  }


  async function handleDeactivate() {

    if (!user) {
      return;
    }


    const confirmed =
      window.confirm(
        `Deactivate ${user.name}?`
      );


    if (!confirmed) {
      return;
    }


    try {

      await deactivateUser(
        user.id
      );

      toast.success(
        "User deactivated successfully"
      );

      await loadUser();

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to deactivate user"
      );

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


  if (!user) {

    return (

      <Box>

        <Button
          startIcon={
            <ArrowBackRoundedIcon />
          }
          onClick={() =>
            navigate("/users")
          }
          sx={{
            mb: 2,
          }}
        >
          Back to Users
        </Button>


        <Typography
          variant="h6"
          color="text.secondary"
        >
          User not found
        </Typography>

      </Box>

    );

  }


  const isActive =
    user.status === "ACTIVE";


  return (

    <Box>

      {/* BACK */}

      <Button
        startIcon={
          <ArrowBackRoundedIcon />
        }
        onClick={() =>
          navigate("/users")
        }
        sx={{
          mb: 2,
        }}
      >
        Back to Users
      </Button>


      {/* HEADER */}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
          gap: 2,
          flexWrap: "wrap",
        }}
      >

        <Box>

          <Typography
            variant="h4"
            fontWeight={700}
          >
            {user.name}
          </Typography>


          <Typography
            color="text.secondary"
            sx={{
              mt: 0.5,
            }}
          >
            User Details
          </Typography>

        </Box>


        <Box
          sx={{
            display: "flex",
            gap: 1,
          }}
        >

          {/* EDIT */}

          <Tooltip title="Edit User">

            <IconButton
              onClick={() =>
                navigate(
                  `/users/${user.id}/edit`
                )
              }
              sx={{
                backgroundColor:
                  "#1976D2",
                color: "#fff",

                "&:hover": {
                  backgroundColor:
                    "#1565C0",
                },
              }}
            >

              <EditRoundedIcon />

            </IconButton>

          </Tooltip>


          {/* DEACTIVATE */}

          {isActive && (

            <Tooltip
              title="Deactivate User"
            >

              <IconButton
                color="error"
                onClick={
                  handleDeactivate
                }
              >

                <DeleteOutlineOutlinedIcon />

              </IconButton>

            </Tooltip>

          )}

        </Box>

      </Box>


      {/* USER INFORMATION */}

      <Paper
        elevation={0}
        sx={{
          border:
            "1px solid #E5E7EB",
          borderRadius: 4,
          p: 4,
        }}
      >

        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            mb: 2,
          }}
        >
          User Information
        </Typography>


        <Divider
          sx={{
            mb: 3,
          }}
        />


        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "1fr 1fr",
            },
            gap: 3,
          }}
        >

          {/* NAME */}

          <InfoItem
            label="Full Name"
            value={user.name}
          />


          {/* EMAIL */}

          <InfoItem
            label="Email"
            value={user.email}
          />


          {/* EMPLOYEE CODE */}

          <InfoItem
            label="Employee Code"
            value={
              user.employeeCode ||
              "—"
            }
          />


          {/* ROLE */}

          <InfoItem
            label="Role"
            value={
              user.role?.name ||
              "—"
            }
          />


          {/* DEPARTMENT */}

          <InfoItem
            label="Department"
            value={
              user.department?.name ||
              "—"
            }
          />


          {/* TEAM */}

          <InfoItem
            label="Team"
            value={
              user.team?.name ||
              "—"
            }
          />


          {/* STATUS */}

          <Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mb: 1,
              }}
            >
              Status
            </Typography>


            <Chip
              label={
                user.status ||
                "UNKNOWN"
              }
              size="small"
              color={
                isActive
                  ? "success"
                  : "default"
              }
            />

          </Box>


          {/* CREATED */}

          <InfoItem
            label="Created"
            value={
              user.createdAt
                ? new Date(
                    user.createdAt
                  ).toLocaleString()
                : "—"
            }
          />


          {/* UPDATED */}

          <InfoItem
            label="Last Updated"
            value={
              user.updatedAt
                ? new Date(
                    user.updatedAt
                  ).toLocaleString()
                : "—"
            }
          />

        </Box>

      </Paper>

    </Box>

  );

}


function InfoItem({
  label,
  value,
}) {

  return (

    <Box>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          mb: 0.5,
        }}
      >
        {label}
      </Typography>


      <Typography
        variant="body1"
        fontWeight={600}
      >
        {value || "—"}
      </Typography>

    </Box>

  );

}