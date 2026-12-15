import axios from "./axios";

export async function getTickets() {
  const { data } = await axios.get("/tickets");
  return data;
}

export async function createTicket(payload) {
  const { data } = await axios.post(
    "/tickets",
    payload
  );

  return data;
}

export async function getTicket(id) {
  const { data } = await axios.get(
    `/tickets/${id}`
  );

  return data;
}

export async function searchTickets(keyword) {
  const { data } = await axios.get(
    `/tickets/search?q=${keyword}`
  );

  return data;
}

export async function assignTicket(id, payload) {
  const { data } = await axios.patch(
    `/tickets/${id}/assign`,
    payload
  );

  return data;
}

export async function updateStatus(id, payload) {
  const { data } = await axios.patch(
    `/tickets/${id}/status`,
    payload
  );

  return data;
}

export async function addComment(id, payload) {
  const { data } = await axios.post(
    `/tickets/${id}/comments`,
    payload
  );

  return data;
}

export async function getActivity(id) {
  const { data } = await axios.get(
    `/tickets/${id}/activity`
  );

  return data;
}

export async function updateTicket(id, payload) {

  const { data } = await axios.patch(
    `/tickets/${id}`,
    payload
  );

  return data;

}


export async function updateTicketStatus(
  ticketId,
  payload
) {

  const { data } = await axios.patch(
    `/tickets/${ticketId}/status`,
    payload
  );

  return data;

}

export async function getAttachments(ticketId) {

  const { data } = await axios.get(
    `/tickets/${ticketId}/attachments`
  );

  return data;

}

export async function uploadAttachments(
  ticketId,
  files
) {

  const formData = new FormData();

  for (const file of files) {
    formData.append("file", file);
  }

  const { data } = await axios.post(
    `/tickets/${ticketId}/attachments`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data;

}


export async function downloadAttachment(id) {
  try {
    const response = await axios.get(
      `/tickets/attachments/${id}/download`,
      {
        responseType: "blob",
      }
    );

    const blobUrl = window.URL.createObjectURL(response.data);

    const link = document.createElement("a");
    link.href = blobUrl;

    // Use the filename supplied by the backend, if available
    const disposition = response.headers["content-disposition"];
    const match = disposition?.match(/filename="?([^"]+)"?/i);

    link.download = match
      ? match[1]
      : `attachment-${id}`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(blobUrl);

  } catch (error) {
    console.error("Attachment download failed:", error);
    throw error;
  }
}


export async function getTicketActivity(ticketId) {

  const { data } = await axios.get(
    `/tickets/${ticketId}/activity`
  );

  return data;

}