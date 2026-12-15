import { useEffect, useState } from "react";

import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
} from "@mui/material";

import toast from "react-hot-toast";

import { getTeams } from "../../api/lookup.api";
import { updateTicket } from "../../api/ticket.api";

export default function TicketEdit({
  ticket,
  onBack,
  onSaved,
}) {

  const [teams, setTeams] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    category: "",
    teamId: "",
  });


  useEffect(() => {

    loadTeams();

    if (ticket) {

      setForm({

        title: ticket.title || "",

        description:
          ticket.description || "",

        priority:
          ticket.priority || "MEDIUM",

        category:
          ticket.category || "",

        teamId:
          ticket.assignedTeam?.id || "",

      });

    }

  }, [ticket]);


  async function loadTeams() {

    try {

      const data = await getTeams();

      setTeams(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      console.error(err);

      toast.error(
        "Unable to load teams"
      );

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


  async function handleSubmit() {

    if (!form.title.trim()) {

      toast.error(
        "Ticket title is required"
      );

      return;

    }


    if (!form.description.trim()) {

      toast.error(
        "Description is required"
      );

      return;

    }


    if (!form.category) {

      toast.error(
        "Please select a category"
      );

      return;

    }


    if (!form.teamId) {

      toast.error(
        "Please select a concerned team"
      );

      return;

    }


    try {

      await updateTicket(
        ticket.id,
        form
      );

      toast.success(
        "Ticket updated successfully"
      );

      await onSaved();

    } catch (err) {

      console.error(err);

      toast.error(
        err.response?.data?.message ||
        "Unable to update ticket"
      );

    }

  }


  return (

    <Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >

        <Typography
          variant="h5"
          fontWeight={700}
        >
          Edit Ticket
        </Typography>

        <Button
          variant="outlined"
          onClick={onBack}
        >
          Back
        </Button>

      </Box>


      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          border: "1px solid #E5E7EB",
        }}
      >

        <Grid
          container
          spacing={3}
        >

          <Grid size={{ xs: 12 }}>

            <TextField
              fullWidth
              required
              label="Ticket Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              InputLabelProps={{
                shrink: true,
              }}
            />

          </Grid>


          <Grid size={{ xs: 12 }}>

            <TextField
              fullWidth
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              multiline
              minRows={5}
              InputLabelProps={{
                shrink: true,
              }}
            />

          </Grid>


          <Grid
            size={{
              xs: 12,
              md: 6,
            }}
          >

            <TextField
              select
              fullWidth
              label="Category"
              name="category"
              value={form.category}
              onChange={handleChange}
              InputLabelProps={{
                shrink: true,
              }}
            >

              <MenuItem value="">
                Select Category
              </MenuItem>

              <MenuItem value="SOFTWARE">
                Software
              </MenuItem>

              <MenuItem value="HARDWARE">
                Hardware
              </MenuItem>

              <MenuItem value="NETWORK">
                Network
              </MenuItem>

              <MenuItem value="DATABASE">
                Database
              </MenuItem>

              <MenuItem value="ACCESS">
                Access Request
              </MenuItem>

            </TextField>

          </Grid>


          <Grid
            size={{
              xs: 12,
              md: 6,
            }}
          >

            <TextField
              select
              fullWidth
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              InputLabelProps={{
                shrink: true,
              }}
            >

              <MenuItem value="LOW">
                Low
              </MenuItem>

              <MenuItem value="MEDIUM">
                Medium
              </MenuItem>

              <MenuItem value="HIGH">
                High
              </MenuItem>

              <MenuItem value="CRITICAL">
                Critical
              </MenuItem>

            </TextField>

          </Grid>


          <Grid size={{ xs: 12 }}>

            <TextField
              select
              fullWidth
              label="Concerned Team"
              name="teamId"
              value={form.teamId}
              onChange={handleChange}
              InputLabelProps={{
                shrink: true,
              }}
            >

              <MenuItem value="">
                Select Team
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

        </Grid>


        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
            mt: 4,
          }}
        >

          <Button
            variant="outlined"
            onClick={onBack}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
          >
            Update Ticket
          </Button>

        </Box>

      </Paper>

    </Box>

  );

}