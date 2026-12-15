import { useEffect, useState } from "react";

import {
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
} from "@mui/material";

import UploadFileRoundedIcon from "@mui/icons-material/UploadFileRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";

import {
  getAttachments,
  uploadAttachments,
  downloadAttachment,
} from "../../api/ticket.api";

import toast from "react-hot-toast";

export default function TicketAttachment({
  ticketId,
}) {

  const [attachments, setAttachments] = useState([]);

  useEffect(() => {

    loadAttachments();

  }, [ticketId]);

  async function loadAttachments() {

    try {

      const data =
        await getAttachments(ticketId);

      setAttachments(data);

    } catch (err) {

      console.error(err);

    }

  }

  async function handleUpload(e) {

    const files = e.target.files;

    if (!files.length) return;

    try {

      await uploadAttachments(
        ticketId,
        files
      );

      toast.success(
        "Attachment uploaded"
      );

      loadAttachments();

    } catch (err) {

      toast.error(
        err.response?.data?.message ||
        "Upload failed"
      );

    }

  }

  return (

    <Paper
      elevation={0}
      sx={{
        p:4,
        mt:3,
        borderRadius:4,
        border:"1px solid #E5E7EB",
      }}
    >

      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >

        <Typography
          variant="h6"
          fontWeight={700}
        >
          Attachments
        </Typography>

        <Button
          component="label"
          variant="contained"
          startIcon={
            <UploadFileRoundedIcon />
          }
        >

          Upload

          <input
            hidden
            multiple
            type="file"
            onChange={handleUpload}
          />

        </Button>

      </Stack>

      <List>

        {attachments.length === 0 ? (

          <Typography
            color="text.secondary"
          >
            No attachments
          </Typography>

        ) : (

          attachments.map(file => (

            <ListItem
              key={file.id}
              secondaryAction={

                <Button
                  startIcon={
                    <DownloadRoundedIcon />
                  }
                  onClick={() =>
                    downloadAttachment(file.id)
                  }
                >
                  Download
                </Button>

              }
            >

              <ListItemText
                primary={file.originalName}
                secondary={
                  `${(
                    file.fileSize /
                    1024
                  ).toFixed(2)} KB`
                }
              />

            </ListItem>

          ))

        )}

      </List>

    </Paper>

  );

}