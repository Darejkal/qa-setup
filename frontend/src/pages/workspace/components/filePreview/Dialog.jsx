import * as React from "react";
import ActionDialog from "components/Dialog/actionDialog";
import DocViewer from "react-doc-viewer";

export default function FileContentDialog({
  fileType,
  fileUrl,
  openDialog,
  onCancel,
}) {

  const close = () => {
    onCancel();
  };

  return (
    <ActionDialog
      size="xl"
      open={openDialog}
      title="File"
      handleCancel={close}
      textCancel=""
      className="custom-dialog"
      isBackDrop={true}
      fullscreen={true}
    >
      <div style={{ height: "80vh" }}>
        {fileType === "image" && (
          <img
            src={fileUrl}
            alt="Preview"
            style={{ maxWidth: "100%", maxHeight: "100%" }}
          />
        )}
        {fileType === "pdf" && (
          <iframe
            src={fileUrl}
            style={{ width: "100%", height: "100%" }}
            title="PDF Preview"
          ></iframe>
        )}
        {(fileType === "word" || fileType === "excel") && (
          <DocViewer documents={{ uri: fileUrl }} />
        )}
        {!fileType && (
          <div style={{ textAlign: "center", color: "red" }}>
            <p>Cannot preview this file.</p>
            <button
              onClick={() => window.open(fileUrl, "_blank")}
              className="btn btn-info"
            >
              <i className="bx bx-download"></i> Download
            </button>
          </div>
        )}
      </div>
    </ActionDialog>
  );
}
