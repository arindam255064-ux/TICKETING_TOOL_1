import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import { api } from "../api";

export default function AttachmentPanel({
  ticketId
}) {
  const [selectedFiles, setSelectedFiles] =
    useState([]);

  const [attachments, setAttachments] =
    useState([]);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [uploading, setUploading] =
    useState(false);

  const fileInputRef = useRef(null);

  const loadAttachments =
    useCallback(async () => {
      try {
        const response = await api.get(
          `/tickets/${ticketId}/attachments`
        );

        setAttachments(
          response.data || []
        );
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Unable to load attachments"
        );
      }
    }, [ticketId]);

  useEffect(() => {
    loadAttachments();
  }, [loadAttachments]);

  function handleFileSelection(event) {
    const files = Array.from(
      event.target.files || []
    );

    setSelectedFiles(files);
    setError("");
    setMessage("");
  }

  async function uploadFiles(event) {
    event.preventDefault();

    if (selectedFiles.length === 0) {
      setError(
        "Please select at least one file"
      );
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      /*
       * Do not manually set Content-Type.
       * Axios/browser will set the multipart boundary.
       */
      const response = await api.post(
        `/tickets/${ticketId}/attachments`,
        formData
      );

      setMessage(
        response.data.message ||
          "Files uploaded successfully"
      );

      setSelectedFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadAttachments();
    } catch (requestError) {
      console.error(
        "Upload request failed:",
        requestError
      );

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to upload files"
      );
    } finally {
      setUploading(false);
    }
  }

  async function downloadAttachment(
    attachment
  ) {
    try {
      const response = await api.get(
        `/attachments/${attachment.id}/download`,
        {
          responseType: "blob"
        }
      );

      const objectUrl =
        URL.createObjectURL(
          response.data
        );

      const downloadLink =
        document.createElement("a");

      downloadLink.href = objectUrl;
      downloadLink.download =
        attachment.original_name;

      document.body.appendChild(
        downloadLink
      );

      downloadLink.click();
      downloadLink.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to download attachment"
      );
    }
  }

  return (
    <section className="card">
      <h2>Attachments</h2>

      <p className="hint">
        Maximum 5 files, 10 MB each. Allowed:
        PNG, JPG, PDF, TXT, CSV and ZIP.
      </p>

      {message && (
        <p className="success">
          {message}
        </p>
      )}

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <form onSubmit={uploadFiles}>
        <label>
          Select files

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.pdf,.txt,.csv,.zip"
            onChange={handleFileSelection}
          />
        </label>

        {selectedFiles.length > 0 && (
          <div className="selected-files">
            {selectedFiles.map((file) => (
              <p key={`${file.name}-${file.size}`}>
                {file.name} —{" "}
                {Math.ceil(file.size / 1024)} KB
              </p>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={
            uploading ||
            selectedFiles.length === 0
          }
        >
          {uploading
            ? "Uploading..."
            : "Upload files"}
        </button>
      </form>

      <div className="attachment-list">
        {attachments.length === 0 ? (
          <p>No attachments uploaded.</p>
        ) : (
          attachments.map(
            (attachment) => (
              <div
                className="attachment-item"
                key={attachment.id}
              >
                <div>
                  <strong>
                    {attachment.original_name}
                  </strong>

                  <small>
                    {Math.ceil(
                      Number(
                        attachment.size_bytes
                      ) / 1024
                    )}{" "}
                    KB · Uploaded by{" "}
                    {attachment.uploaded_by_name}
                  </small>
                </div>

                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    downloadAttachment(
                      attachment
                    )
                  }
                >
                  Download
                </button>
              </div>
            )
          )
        )}
      </div>
    </section>
  );
}