import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  CircularProgress,
  Divider,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import toast from "react-hot-toast";

import {
  getDepartment,
  updateDepartment,
} from "../../api/department.api";


export default function DepartmentEdit() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });


  useEffect(() => {
    loadDepartment();
  }, [id]);


  async function loadDepartment() {

    try {

      setLoading(true);

      const department =
        await getDepartment(id);

      console.log(
        "DEPARTMENT FOR EDIT:",
        department
      );

      setForm({
        name: department.name || "",
        description:
          department.description || "",
      });

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to load department"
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


    if (!form.name.trim()) {

      toast.error(
        "Department name is required"
      );

      return;

    }


    try {

      setSaving(true);

      await updateDepartment(
        id,
        {
          name: form.name.trim(),
          description:
            form.description.trim(),
        }
      );


      toast.success(
        "Department updated successfully"
      );


      navigate(
        `/departments/${id}`
      );

    } catch (error) {

      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to update department"
      );

    } finally {

      setSaving(false);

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


  return (

    <Box>

      {/* BACK */}

      <Button
        startIcon={
          <ArrowBackRoundedIcon />
        }
        onClick={() =>
          navigate(`/departments/${id}`)
        }
        sx={{
          mb: 2,
        }}
      >
        Back to Department
      </Button>


      {/* TITLE */}

      <Typography
        variant="h4"
        fontWeight={700}
      >
        Edit Department
      </Typography>


      <Typography
        color="text.secondary"
        sx={{
          mt: 0.5,
          mb: 3,
        }}
      >
        Update department information.
      </Typography>


      {/* FORM */}

      <Paper
        component="form"
        onSubmit={handleSubmit}
        elevation={0}
        sx={{
          maxWidth: 800,
          p: 4,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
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


        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >

          {/* NAME */}

          <TextField
            fullWidth
            required
            label="Department Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
          />


          {/* DESCRIPTION */}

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


          {/* BUTTONS */}

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
              pt: 1,
            }}
          >

            <Button
              variant="outlined"
              onClick={() =>
                navigate(
                  `/departments/${id}`
                )
              }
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

        </Box>

      </Paper>

    </Box>

  );

}