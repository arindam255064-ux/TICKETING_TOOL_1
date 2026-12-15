import { useEffect, useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  MenuItem,
  TextField,
} from "@mui/material";

import { getTeams } from "../../api/lookup.api";

import {
  assignTicket,
  getTicket,
} from "../../api/ticket.api";


export default function AssignTicketDialog({
  open,
  onClose,
  ticketId,
  onAssigned,
}) {

  const [teams, setTeams] = useState([]);

  const [teamId, setTeamId] = useState("");

  const [loading, setLoading] = useState(false);


  // ==================================================
  // LOAD CURRENT TICKET + TEAMS
  // ==================================================

  useEffect(() => {

    if (!open || !ticketId) {
      return;
    }

    loadData();

  }, [open, ticketId]);


  async function loadData() {

    try {

      setLoading(true);


      const [
        teamsData,
        ticketData,
      ] = await Promise.all([

        getTeams(),

        getTicket(ticketId),

      ]);


      // Load teams

      setTeams(
        teamsData || []
      );


      // ==================================================
      // PRE-SELECT CURRENT TEAM
      // ==================================================

      setTeamId(
        ticketData.assignedTeam?.id || ""
      );


    } catch (err) {

      console.error(
        "Unable to load assignment data:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Unable to load ticket assignment details"
      );


    } finally {

      setLoading(false);

    }

  }


  // ==================================================
  // ASSIGN TICKET
  // ==================================================

  async function handleAssign() {

    if (!teamId) {

      alert(
        "Please select a team"
      );

      return;

    }


    try {

      setLoading(true);


      await assignTicket(

        ticketId,

        {
          teamId,
        }

      );


      // Refresh ticket details

      if (onAssigned) {

        await onAssigned();

      }


      // Close dialog

      onClose();


    } catch (err) {

      console.error(err);


      alert(

        err.response?.data?.message ||

        "Unable to assign ticket"

      );

    } finally {

      setLoading(false);

    }

  }


  // ==================================================
  // DIALOG
  // ==================================================

  return (

    <Dialog

      open={open}

      onClose={loading ? undefined : onClose}

      fullWidth

      maxWidth="sm"

    >

      <DialogTitle>

        Assign Team

      </DialogTitle>


      <DialogContent>

        <TextField

          select

          fullWidth

          sx={{
            mt: 2,
          }}

          label="Concerned Team"

          value={teamId}

          onChange={(e) =>
            setTeamId(e.target.value)
          }

          disabled={loading}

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

      </DialogContent>


      <DialogActions>

        <Button

          onClick={onClose}

          disabled={loading}

        >

          Cancel

        </Button>


        <Button

          variant="contained"

          onClick={handleAssign}

          disabled={
            loading || !teamId
          }

        >

          {loading
            ? "Assigning..."
            : "Assign"}

        </Button>

      </DialogActions>

    </Dialog>

  );

}