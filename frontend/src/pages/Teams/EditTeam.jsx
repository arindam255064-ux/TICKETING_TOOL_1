import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Divider,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import toast from "react-hot-toast";

import {
  getTeam,
  updateTeam,
} from "../../api/team.api";

import {
  getDepartments,
} from "../../api/department.api";


export default function EditTeam() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    departmentId: "",
  });


  useEffect(() => {
    loadData();
  }, [id]);


  async function loadData() {

    try {

      setLoading(true);

      const [
        team,
        departmentsData,
      ] = await Promise.all([
        getTeam(id),
        getDepartments(),
      ]);

      console.log(
        "TEAM DETAILS RESPONSE:",
        team
      );


      /*
      |--------------------------------------------------------------------------
      | Department Options
      |--------------------------------------------------------------------------
      |
      | getDepartments() returns active departments.
      |
      | If the team is currently assigned to an inactive department,
      | that department will not be present in departmentsData.
      |
      | We therefore add the team's current department to the dropdown
      | if it is missing.
      |
      */

      const currentDepartment =
        team.department || null;


      let departmentOptions =
        Array.isArray(departmentsData)
          ? [...departmentsData]
          : [];


      if (
        currentDepartment &&
        !departmentOptions.some(
          (department) =>
            department.id === currentDepartment.id
        )
      ) {

        departmentOptions = [
          currentDepartment,
          ...departmentOptions,
        ];

      }


      setDepartments(
        departmentOptions
      );


      /*
      |--------------------------------------------------------------------------
      | Populate Form
      |--------------------------------------------------------------------------
      */

      setForm({

        name:
          team.name || "",

        description:
          team.description || "",

        departmentId:
          team.departmentId ||
          team.department?.id ||
          "",

      });

    } catch (error) {

      console.error(
        "Unable to load team:",
        error
      );

      toast.error(
        error.response?.data?.message ||
        "Unable to load team"
      );

    } finally {

      setLoading(false);

    }

  }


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


  async function handleSubmit(event) {

    event.preventDefault();


    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */

    if (!form.name.trim()) {

      toast.error(
        "Team name is required"
      );

      return;

    }


    if (!form.departmentId) {

      toast.error(
        "Please select a department"
      );

      return;

    }


    /*
    |--------------------------------------------------------------------------
    | Update Team
    |--------------------------------------------------------------------------
    */

    try {

      setSaving(true);


      await updateTeam(id, {

        name:
          form.name.trim(),

        description:
          form.description.trim(),

        departmentId:
          form.departmentId,

      });


      toast.success(
        "Team updated successfully"
      );


      navigate(
        `/teams/${id}`
      );

    } catch (error) {

      console.error(
        "Unable to update team:",
        error
      );


      toast.error(
        error.response?.data?.message ||
        "Unable to update team"
      );

    } finally {

      setSaving(false);

    }

  }


  /*
  |--------------------------------------------------------------------------
  | Loading State
  |--------------------------------------------------------------------------
  */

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


  /*
  |--------------------------------------------------------------------------
  | Page
  |--------------------------------------------------------------------------
  */

  return (

    <Box>

      {/* Back Button */}

      <Button

        startIcon={
          <ArrowBackRoundedIcon />
        }

        onClick={() =>
          navigate(`/teams/${id}`)
        }

        sx={{
          mb: 2,
        }}

      >

        Back to Team

      </Button>


      {/* Page Heading */}

      <Typography
        variant="h4"
        fontWeight={700}
      >

        Edit Team

      </Typography>


      <Typography
        color="text.secondary"
        sx={{
          mt: 0.5,
          mb: 3,
        }}
      >

        Update team information and
        department assignment.

      </Typography>


      {/* Form */}

      <Paper

        component="form"

        onSubmit={handleSubmit}

        elevation={0}

        sx={{
          maxWidth: 800,

          p: 4,

          borderRadius: 4,

          border:
            "1px solid #E5E7EB",
        }}

      >

        {/* Section Heading */}

        <Typography

          variant="h6"

          fontWeight={700}

          sx={{
            mb: 2,
          }}

        >

          Team Information

        </Typography>


        <Divider
          sx={{
            mb: 3,
          }}
        />


        <Box

          sx={{
            display: "flex",

            flexDirection: "column",

            gap: 3,
          }}

        >

          {/* Team Name */}

          <TextField

            fullWidth

            required

            label="Team Name"

            name="name"

            value={form.name}

            onChange={handleChange}

            InputLabelProps={{
              shrink: true,
            }}

          />


          {/* Description */}

          <TextField

            fullWidth

            multiline

            minRows={5}

            label="Description"

            name="description"

            value={form.description}

            onChange={handleChange}

            InputLabelProps={{
              shrink: true,
            }}

          />


          {/* Department */}

          <TextField

            select

            fullWidth

            required

            label="Department"

            name="departmentId"

            value={form.departmentId}

            onChange={handleChange}

            InputLabelProps={{
              shrink: true,
            }}

          >

            {departments.map(
              (department) => (

                <MenuItem

                  key={department.id}

                  value={department.id}

                >

                  {department.name}

                  {department.active === false
                    ? " (Inactive)"
                    : ""}

                </MenuItem>

              )
            )}

          </TextField>


          {/* Buttons */}

          <Box

            sx={{
              display: "flex",

              justifyContent:
                "flex-end",

              gap: 2,

              pt: 1,
            }}

          >

            {/* Cancel */}

            <Button

              variant="outlined"

              onClick={() =>
                navigate(`/teams/${id}`)
              }

              disabled={saving}

            >

              Cancel

            </Button>


            {/* Save */}

            <Button

              type="submit"

              variant="contained"

              startIcon={

                saving

                  ? (
                    <CircularProgress
                      size={18}
                      color="inherit"
                    />
                  )

                  : (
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

        </Box>

      </Paper>

    </Box>

  );

}