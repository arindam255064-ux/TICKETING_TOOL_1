import {
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Box,
  Typography,
} from "@mui/material";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

function roleColor(role) {
  switch (role) {
    case "SUPER_ADMIN":
      return "error";
    case "ADMIN":
      return "warning";
    case "TEAM":
      return "info";
    default:
      return "default";
  }
}

function statusColor(status) {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "INACTIVE":
      return "error";
    default:
      return "default";
  }
}

export default function UserTable({
  users,
  loading,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <Paper
    sx={{
        borderRadius:4,
        overflowX:"auto",
    }}
>
        <CircularProgress />
      </Paper>
    );
  }

  return (
    <TableContainer
  component={Paper}
  elevation={0}
  sx={{
    width: "100%",
    borderRadius: 4,
    border: "1px solid #E5E7EB",
    overflowX: "auto",
  }}
>
      <Table
  stickyHeader
  sx={{
    minWidth: 1000,
  }}
>

        <TableHead>

          <TableRow>

            <TableCell>User</TableCell>

            <TableCell>Role</TableCell>

            <TableCell>Department</TableCell>

            <TableCell>Team</TableCell>

            <TableCell>Status</TableCell>

            <TableCell align="center">
              Actions
            </TableCell>

          </TableRow>

        </TableHead>

        <TableBody>

          {users.length === 0 ? (

            <TableRow>

              <TableCell
                colSpan={6}
              >
                <Box
                  sx={{
                    py: 8,
                    textAlign: "center",
                  }}
                >
                  <Typography
                    color="text.secondary"
                  >
                    No users found.
                  </Typography>
                </Box>
              </TableCell>

            </TableRow>

          ) : (

            users.map((user) => (

              <TableRow
                key={user.id}
                hover
                sx={{
                  "&:hover": {
                    background: "#F8FAFC",
                  },
                }}
              >

                <TableCell>

                  <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >

                    <Avatar
                      sx={{
                        bgcolor: "#005BAC",
                        width: 46,
                        height: 46,
                        fontWeight: 700,
                      }}
                    >
                      {user.name.charAt(0)}
                    </Avatar>

                    <Box>

                      <Typography
                        fontWeight={700}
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

                </TableCell>

                <TableCell>

                  <Chip
                    label={user.role?.name}
                    color={roleColor(user.role?.name)}
                    size="small"
                  />

                </TableCell>

                <TableCell>

                  {user.department?.name || "-"}

                </TableCell>

                <TableCell>

                  {user.team?.name || "-"}

                </TableCell>

                <TableCell>

                  <Chip
                    label={user.status}
                    color={statusColor(user.status)}
                    size="small"
                  />

                </TableCell>

                <TableCell
                  align="center"
                >

                  <Tooltip title="Edit User">

                    <IconButton
                      color="primary"
                      onClick={() => onEdit(user)}
                    >
                      <EditOutlinedIcon />
                    </IconButton>

                  </Tooltip>

                  <Tooltip title="Deactivate User">

                    <IconButton
                      color="error"
                      onClick={() => onDelete(user)}
                    >
                      <DeleteOutlineOutlinedIcon />
                    </IconButton>

                  </Tooltip>

                </TableCell>

              </TableRow>

            ))

          )}

        </TableBody>

      </Table>

    </TableContainer>
  );
}