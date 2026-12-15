import {
  Paper,
  Box,
  TextField,
  Button,
  InputAdornment,
  MenuItem,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";

export default function TicketToolbar({
  search,
  onSearch,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  onRefresh,
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        mb: 3,
        borderRadius: 4,
        border: "1px solid #E5E7EB",
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Left */}

        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <TextField
            placeholder="Search ticket..."
            value={search}
            onChange={(e) =>
              onSearch(e.target.value)
            }
            sx={{
              minWidth: 300,
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            label="Status"
            value={status}
            onChange={(e) =>
              onStatusChange(e.target.value)
            }
            sx={{
              width: 180,
            }}
          >
            <MenuItem value="">
              All
            </MenuItem>

            <MenuItem value="OPEN">
              Open
            </MenuItem>

            <MenuItem value="IN_PROGRESS">
              In Progress
            </MenuItem>

            <MenuItem value="RESOLVED">
              Resolved
            </MenuItem>

            <MenuItem value="CLOSED">
              Closed
            </MenuItem>
          </TextField>

          <TextField
            select
            label="Priority"
            value={priority}
            onChange={(e) =>
              onPriorityChange(e.target.value)
            }
            sx={{
              width: 180,
            }}
          >
            <MenuItem value="">
              All
            </MenuItem>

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
        </Box>

        {/* Right */}

        <Box
          sx={{
            display: "flex",
            gap: 2,
          }}
        >
          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={onRefresh}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<DownloadRoundedIcon />}
          >
            Export
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}