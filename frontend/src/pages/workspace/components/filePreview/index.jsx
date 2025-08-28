import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Tooltip, OverlayTrigger } from "react-bootstrap";
import DocViewer from "react-doc-viewer";
import FileContentDialog from "./Dialog";
import "../style.scss";

const filePreview = ({
  caseObject,
  fileSelect,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [zoom, setZoom] = useState(1);
  const fileUrl = `${import.meta.env.REACT_APP_API_FILE_STORAGE
    }/filestorage/download?path=${fileSelect?.path}`;

  const fileType = useMemo(() => {
    const extension = fileSelect?.extension?.toLowerCase();
    switch (extension) {
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "image";
      case "pdf":
        return "pdf";
      case "doc":
      case "docx":
        return "word";
      case "xls":
      case "xlsx":
        return "excel";
      default:
        return null;
    }
  }, [fileSelect]);

  const handleOpenDialog = () => {
    setOpenDialog(true);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.2, 3)); // max zoom 3x
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.2, 0.5)); // min zoom 0.5x
  };

  return (
    <div className="widget-item">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">
          {fileSelect?.fileName ?? "File Preview"}
        </h6>
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Zoom Out</Tooltip>}>
          <button
            onClick={handleZoomOut}
            className="btn"
            style={{ marginLeft: "auto", color: "white", padding: "0px" }}
          >
            <i className="bx bx-minus"></i>
          </button>
        </OverlayTrigger>
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Zoom In</Tooltip>}>
          <button
            onClick={handleZoomIn}
            className="btn"
            style={{ marginLeft: 5, color: "white", padding: "0px" }}
          >
            <i className="bx bx-plus"></i>
          </button>
        </OverlayTrigger>
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Full View</Tooltip>}>
          <button
            onClick={handleOpenDialog}
            className="btn"
            style={{ marginLeft: 5, color: "white", padding: "0px" }}
          >
            <i className="bx bx-show"></i>
          </button>
        </OverlayTrigger>
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Download File</Tooltip>}>
          <button
            onClick={() => window.open(fileUrl, "_blank")}
            className="btn"
            style={{ marginLeft: 5, color: "white", padding: "0px" }}
          >
            <i className="bx bx-download"></i>
          </button>
        </OverlayTrigger>
      </div>
      <div
        className="d-flex pt-1 custom-file-scrollbar-css"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "scroll",
          justifyContent: "center",
        }}
        role="button"
        onClick={() => setOpenDialog(true)}
      >
        {caseObject && fileSelect && (
          <>
            {fileType === "image" && (
              <img
                src={fileUrl}
                alt="Preview"
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  transform: `scale(${zoom})`,
                  transformOrigin: "0 0",
                }}
              />
            )}
            {fileType === "pdf" && (
              <iframe
                src={fileUrl}
                style={{
                  width: "100%",
                  height: "100%",
                  transform: `scale(${zoom})`,
                  transformOrigin: "0 0",
                }}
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
          </>
        )}
        {!fileSelect && (
          <div style={{ textAlign: "center", color: "red" }}>
            <p>No file selected.</p>
          </div>
        )}
      </div>
      <FileContentDialog
        openDialog={openDialog}
        fileType={fileType}
        fileUrl={fileUrl}
        onCancel={() => setOpenDialog(false)}
      />
    </div>
  );
};

export default filePreview;
