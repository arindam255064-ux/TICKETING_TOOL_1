import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import toast from "react-hot-toast";

import {
  getUser,
  updateUser,
} from "../../api/user.api";

import {
  getRoles,
  getDepartments,
  getTeams,
} from "../../api/lookup.api";


export default function UserEdit() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    roleId: "",
    departmentId: "",
    teamId: "",
  });


  // ==================================================
  // LOAD USER + LOOKUPS
  // ==================================================

  useEffect(() => {
    loadData();
  }, [id]);


 async function loadData() {
  try {
    setLoading(true);

    // -----------------------------------------
    // Load USER first
    // -----------------------------------------

    const userData = await getUser(id);

    console.log("USER DATA:", userData);

    // -----------------------------------------
    // Load lookups independently
    // -----------------------------------------

    let roleData = [];
    let departmentData = [];
    let teamData = [];

    try {
      roleData = await getRoles();
    } catch (error) {
      console.error("Unable to load roles:", error);
    }

    try {
      departmentData = await getDepartments();
    } catch (error) {
      console.error(
        "Unable to load departments:",
        error
      );
    }

    try {
      teamData = await getTeams();
    } catch (error) {
      console.error(
        "Unable to load teams:",
        error
      );
    }

    // -----------------------------------------
    // Set lookup data
    // -----------------------------------------

    setRoles(roleData || []);
    setDepartments(departmentData || []);
    setTeams(teamData || []);

    // -----------------------------------------
    // Populate USER
    // -----------------------------------------

    setForm({
      name: userData.name || "",
      email: userData.email || "",

      roleId:
        userData.role?.id ||
        userData.roleId ||
        "",

      departmentId:
        userData.department?.id ||
        userData.departmentId ||
        "",

      teamId:
        userData.team?.id ||
        userData.teamId ||
        "",
    });

  } catch (error) {

    console.error(
      "Unable to load user:",
      error
    );

    toast.error(
      error.response?.data?.message ||
      "Unable to load user"
    );

  } finally {

    setLoading(false);

  }
}
  // ==================================================
  // HANDLE INPUT CHANGE
  // ==================================================

  function handleChange(event) {

    const {
      name,
      value,
    } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

  }


  // ==================================================
  // UPDATE USER
  // ==================================================

  async function handleSubmit(event) {

    event.preventDefault();


    if (!form.name.trim()) {

      toast.error(
        "Name is required"
      );

      return;

    }


    if (!form.email.trim()) {

      toast.error(
        "Email is required"
      );

      return;

    }


    if (!form.roleId) {

      toast.error(
        "Please select a role"
      );

      return;

    }


    try {

      setSaving(true);


      const payload = {

        name:
          form.name.trim(),

        email:
          form.email.trim(),

        roleId:
          form.roleId,

        departmentId:
          form.departmentId ||
          null,

        teamId:
          form.teamId ||
          null,

      };


      console.log(
        "UPDATE PAYLOAD:",
        payload
      );


      await updateUser(
        id,
        payload
      );


      toast.success(
        "User updated successfully"
      );


      navigate(
        `/users/${id}`
      );


    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to update user"
      );

    } finally {

      setSaving(false);

    }

  }


  // ==================================================
  // LOADING
  // ==================================================

  if (loading) {

    return (

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 400,
        }}
      >

        <CircularProgress />

      </Box>

    );

  }


  // ==================================================
  // PAGE
  // ==================================================

  return (

    <Box>

      {/* HEADER */}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >

        <Box>

          <Typography
            variant="h4"
            fontWeight={700}
          >
            Edit User
          </Typography>

          <Typography
            color="text.secondary"
            sx={{
              mt: 0.5,
            }}
          >
            Update user information
          </Typography>

        </Box>


        <Button
          variant="outlined"
          startIcon={
            <ArrowBackRoundedIcon />
          }
          onClick={() =>
            navigate(
              `/users/${id}`
            )
          }
        >
          Back to User
        </Button>

      </Box>


      {/* FORM */}

      <Card
        elevation={0}
        sx={{
          border:
            "1px solid #E5E7EB",
          borderRadius: 3,
        }}
      >

        <CardContent sx={{ p: 4 }}>

          <Box
            component="form"
            onSubmit={handleSubmit}
          >

            <Grid
              container
              spacing={3}
            >

              {/* NAME */}

              <Grid
                size={{
                  xs: 12,
                  md: 6,
                }}
              >

                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

              </Grid>


              {/* EMAIL */}

              <Grid
                size={{
                  xs: 12,
                  md: 6,
                }}
              >

                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

              </Grid>


              {/* ROLE */}

              <Grid
                size={{
                  xs: 12,
                  md: 4,
                }}
              >

                <TextField
                  select
                  fullWidth
                  label="Role"
                  name="roleId"
                  value={form.roleId}
                  onChange={handleChange}
                  required
                >

                  <MenuItem value="">
                    Select Role
                  </MenuItem>

                  {roles.map((role) => (

                    <MenuItem
                      key={role.id}
                      value={role.id}
                    >
                      {role.name}
                    </MenuItem>

                  ))}

                </TextField>

              </Grid>


              {/* DEPARTMENT */}

              <Grid
                size={{
                  xs: 12,
                  md: 4,
                }}
              >

                <TextField
                  select
                  fullWidth
                  label="Department"
                  name="departmentId"
                  value={
                    form.departmentId
                  }
                  onChange={handleChange}
                >

                  <MenuItem value="">
                    No Department
                  </MenuItem>

                  {departments.map(
                    (department) => (

                      <MenuItem
                        key={department.id}
                        value={
                          department.id
                        }
                      >
                        {department.name}
                      </MenuItem>

                    )
                  )}

                </TextField>

              </Grid>


              {/* TEAM */}

              <Grid
                size={{
                  xs: 12,
                  md: 4,
                }}
              >

                <TextField
                  select
                  fullWidth
                  label="Team"
                  name="teamId"
                  value={form.teamId}
                  onChange={handleChange}
                >

                  <MenuItem value="">
                    No Team
                  </MenuItem>

                  {teams.map((team) => (

                    <MenuItem
                      key={team.id}
                      value={team.id}
                    >
                      {team.name}
                    </MenuItem>

                  ))}

                </TextField>

              </Grid>


              {/* BUTTONS */}

              <Grid
                size={{
                  xs: 12,
                }}
              >

                <Box
                  sx={{
                    display: "flex",
                    justifyContent:
                      "flex-end",
                    gap: 2,
                    mt: 2,
                  }}
                >

                  <Button
                    variant="outlined"
                    onClick={() =>
                      navigate(
                        `/users/${id}`
                      )
                    }
                    disabled={saving}
                  >
                    Cancel
                  </Button>


                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={
                      saving ? (
                        <CircularProgress
                          size={18}
                          color="inherit"
                        />
                      ) : (
                        <SaveRoundedIcon />
                      )
                    }
                    disabled={saving}
                  >

                    {saving
                      ? "Saving..."
                      : "Save Changes"}

                  </Button>

                </Box>

              </Grid>

            </Grid>

          </Box>

        </CardContent>

      </Card>

    </Box>

  );

}