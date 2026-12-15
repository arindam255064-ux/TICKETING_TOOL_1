
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
  Paper,
  Avatar,
  Typography,
  Grid,
  Chip,
  Box,
  Divider,
  Button,
  Stack,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import ListAltRoundedIcon from "@mui/icons-material/ListAltRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";

import EditProfileDialog from "./EditProfileDialog";

import { loginSuccess } from "../../store/authSlice";

import {
  updateProfile,
  getMyPermissions,
} from "../../api/auth.api";

import toast from "react-hot-toast";


const permissionGroups = {
  dashboard: "Dashboard",
  department: "Department Management",
  permission: "Permission Management",
  report: "Reports",
  role: "Role Management",
  system: "System Administration",
  team: "Team Management",
  ticket: "Ticket Management",
  user: "User Management",
};


function formatPermissionName(name = "") {
  return name
    .split(".")
    .slice(1)
    .join(" ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}


function formatPermissionDescription(permission) {
  return (
    permission.description ||
    `${formatPermissionName(permission.name)} permission`
  );
}


function getStatusColor(status) {
  if (status === "ACTIVE") return "success";
  if (status === "LOCKED") return "error";
  return "default";
}


function DetailItem({ label, value }) {
  return (
    <Box>
      <Typography
        variant="caption"
        color="text.secondary"
        fontWeight={600}
      >
        {label}
      </Typography>

      <Typography
        variant="body1"
        fontWeight={500}
        sx={{ mt: 0.5, overflowWrap: "anywhere" }}
      >
        {value || "-"}
      </Typography>
    </Box>
  );
}


export default function Profile() {
  const user = useSelector(
    (state) => state.auth.user
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [openEdit, setOpenEdit] = useState(false);

  const [permissionData, setPermissionData] = useState(null);

  const [permissionsLoading, setPermissionsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPermissions() {
      try {
        setPermissionsLoading(true);

        const result = await getMyPermissions();

        if (active) {
          setPermissionData(result);
        }
      } catch (err) {
        console.error("Unable to load permissions:", err);

        if (active) {
          toast.error(
            err.response?.data?.message ||
            "Unable to load your permissions"
          );
        }
      } finally {
        if (active) {
          setPermissionsLoading(false);
        }
      }
    }

    loadPermissions();

    return () => {
      active = false;
    };
  }, []);


  const permissions = permissionData?.permissions || [];

  const groupedPermissions = permissions.reduce(
    (groups, permission) => {
      const category = permission.name.split(".")[0];

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(permission);

      return groups;
    },
    {}
  );


  async function handleProfileSave(data) {
    try {
      const updatedUser = await updateProfile(data);

      dispatch(
        loginSuccess({
          token: localStorage.getItem("token"),
          user: updatedUser,
        })
      );

      toast.success("Profile updated successfully");

      setOpenEdit(false);

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Unable to update profile"
      );
    }
  }


  return (
    <Box>

      {/* PAGE TITLE */}

      <Typography
        variant="h4"
        fontWeight={700}
        mb={3}
      >
        My Profile
      </Typography>


      {/* 1. PROFILE HEADER */}

      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={3}
        >
          <Avatar
            sx={{
              width: 88,
              height: 88,
              bgcolor: "#005BAC",
              fontSize: 34,
              fontWeight: 700,
            }}
          >
            {user?.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
          </Avatar>

          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h5"
              fontWeight={700}
            >
              {user?.name || "User"}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              {user?.email || "-"}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              useFlexGap
              sx={{ mt: 1.5 }}
            >
              <Chip
                label={user?.employeeCode || "No Employee Code"}
                size="small"
                variant="outlined"
              />

              <Chip
                label={
                  permissionData?.role?.name ||
                  user?.role?.name ||
                  "No Role"
                }
                color="primary"
                size="small"
              />

              <Chip
                label={user?.status || "UNKNOWN"}
                color={getStatusColor(user?.status)}
                size="small"
              />
            </Stack>
          </Box>

          <Button
            variant="contained"
            startIcon={<EditRoundedIcon />}
            onClick={() => setOpenEdit(true)}
          >
            Edit Profile
          </Button>
        </Stack>
      </Paper>


      {/* 2. PERSONAL AND EMPLOYMENT DETAILS */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          mb={3}
        >
          <PersonOutlineIcon color="primary" />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Personal & Employment Details
          </Typography>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Full Name"
              value={user?.name}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Employee Code"
              value={user?.employeeCode}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Email Address"
              value={user?.email}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Phone Number"
              value={user?.phone}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Role"
              value={
                permissionData?.role?.name ||
                user?.role?.name
              }
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Department"
              value={user?.department?.name}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Team"
              value={user?.team?.name}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <DetailItem
              label="Account Status"
              value={user?.status}
            />
          </Grid>

        </Grid>
      </Paper>


      {/* 3. MY ACCESS AND PERMISSIONS */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          mb={1}
        >
          <ShieldOutlinedIcon color="primary" />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            My Access & Permissions
          </Typography>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          mb={3}
        >
          These are the permissions currently assigned to your account.
        </Typography>

        <Divider sx={{ mb: 3 }} />

        {permissionsLoading ? (

          <Box
            display="flex"
            justifyContent="center"
            py={4}
          >
            <CircularProgress size={28} />
          </Box>

        ) : permissions.length === 0 ? (

          <Typography
            color="text.secondary"
            textAlign="center"
            py={3}
          >
            No active permissions assigned to your role.
          </Typography>

        ) : (

          <Stack spacing={3}>

            <Box>
              <Chip
                label={`${permissions.length} Active Permissions`}
                color="success"
                size="small"
              />
            </Box>

            {Object.entries(groupedPermissions).map(
              ([category, items]) => (

                <Box key={category}>

                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    mb={1.5}
                  >
                    {permissionGroups[category] ||
                      category.toUpperCase()}
                  </Typography>

                  <Grid container spacing={2}>

                    {items.map((permission) => (

                      <Grid
                        key={permission.id}
                        size={{ xs: 12, sm: 6, md: 4 }}
                      >
                        <Box
                          sx={{
                            p: 2,
                            height: "100%",
                            borderRadius: 2,
                            border: "1px solid #E5E7EB",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 1.5,
                          }}
                        >
                          <CheckCircleOutlineIcon
                            color="success"
                            fontSize="small"
                            sx={{ mt: 0.2 }}
                          />

                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              fontWeight={700}
                            >
                              {formatPermissionName(
                                permission.name
                              )}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {formatPermissionDescription(
                                permission
                              )}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>

                    ))}

                  </Grid>

                </Box>

              )
            )}

          </Stack>

        )}
      </Paper>

      {/* 4. GRIEVANCE AND SUPPORT CENTER */}

      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
          mb: 3,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          mb={1}
        >
          <SupportAgentRoundedIcon color="primary" />

          <Typography
            variant="h6"
            fontWeight={700}
          >
            Grievance & Support Center
          </Typography>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          Raise a workplace, access, profile, or portal-related
          grievance and communicate with the support team.
          You can also track the status of your submitted grievances.
        </Typography>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 2.5,
                height: "100%",
                border: "1px solid #E5E7EB",
                borderRadius: 3,
              }}
            >
              <AddCircleOutlineRoundedIcon
                color="primary"
                sx={{ fontSize: 32, mb: 1 }}
              />

              <Typography
                variant="subtitle1"
                fontWeight={700}
              >
                Submit a Grievance
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, mb: 2 }}
              >
                Submit a new grievance or raise a concern
                with the appropriate support team.
              </Typography>

              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate("/grievances")}
              >
                Submit Grievance
              </Button>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 2.5,
                height: "100%",
                border: "1px solid #E5E7EB",
                borderRadius: 3,
              }}
            >
              <ListAltRoundedIcon
                color="primary"
                sx={{ fontSize: 32, mb: 1 }}
              />

              <Typography
                variant="subtitle1"
                fontWeight={700}
              >
                My Grievances
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5, mb: 2 }}
              >
                View submitted grievances, check their status,
                and continue the conversation with the support team.
              </Typography>

              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate("/grievances")}
              >
                View Grievances
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>



      {/* EDIT PROFILE DIALOG */}

      <EditProfileDialog
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        user={user}
        onSave={handleProfileSave}
      />

    </Box>
  );
}
