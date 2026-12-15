
import { useState } from "react";

import {
  Paper,
  Typography,
  Box,
  Avatar,
  TextField,
  Button,
  Divider,
  Checkbox,
  FormControlLabel,
  Chip,
} from "@mui/material";

import SendRoundedIcon from "@mui/icons-material/SendRounded";

export default function TicketComments({
  comments = [],
  onAddComment,
}) {
  const [comment, setComment] = useState("");
  const [internal, setInternal] = useState(false);

  function handleSubmit() {
    if (!comment.trim()) return;

    onAddComment(comment, internal);

    setComment("");
    setInternal(false);
  }

  return (
    <Paper
      elevation={0}
      sx={{
        mt: 3,
        p: 4,
        borderRadius: 4,
        border: "1px solid #E5E7EB",
      }}
    >
      <Typography variant="h6" fontWeight={700} mb={3}>
        Comments
      </Typography>

      {comments.length === 0 ? (
        <Typography color="text.secondary">
          No comments available.
        </Typography>
      ) : (
        comments.map((item) => (
          <Box key={item.id} sx={{ mb: 3 }}>
            <Box
              display="flex"
              gap={2}
              alignItems="flex-start"
            >
              <Avatar
                sx={{
                  bgcolor: "#005BAC",
                  width: 42,
                  height: 42,
                }}
              >
                {item.user?.name?.charAt(0) || "U"}
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  display="flex"
                  gap={1}
                  alignItems="center"
                  flexWrap="wrap"
                >
                  <Typography fontWeight={700}>
                    {item.user?.name || "User"}
                  </Typography>

                  {item.internal && (
                    <Chip
                      label="Internal"
                      size="small"
                      color="warning"
                      variant="outlined"
                    />
                  )}
                </Box>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {new Date(item.createdAt).toLocaleString()}
                </Typography>

                <Typography
                  mt={1}
                  sx={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    fontSize: "15px",
                    lineHeight: 1.6,
                  }}
                >
                  {item.message}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ mt: 2 }} />
          </Box>
        ))
      )}

      <TextField
        fullWidth
        multiline
        minRows={2}
        placeholder="Write a comment..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        sx={{
          mt: 2,
          "& .MuiInputBase-root": {
            alignItems: "flex-start",
          },
          "& textarea": {
            resize: "vertical",
            overflow: "auto",
            minHeight: "50px",
            maxHeight: "300px",
          },
        }}
      />

      <FormControlLabel
        sx={{ mt: 1 }}
        control={
          <Checkbox
            checked={internal}
            onChange={(e) => setInternal(e.target.checked)}
          />
        }
        label="Internal Comment"
      />

      <Box
        mt={2}
        display="flex"
        justifyContent="flex-end"
      >
        <Button
          variant="contained"
          endIcon={<SendRoundedIcon />}
          onClick={handleSubmit}
          disabled={!comment.trim()}
        >
          Add Comment
        </Button>
      </Box>
    </Paper>
  );
}
