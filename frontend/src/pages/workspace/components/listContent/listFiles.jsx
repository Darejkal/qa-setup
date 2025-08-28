import React, { useDebugValue, useEffect, useRef, useState } from "react";
import { Button, Row, Col, Card, ProgressBar } from "react-bootstrap";
import "../style.scss";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import FileStorageService from "services/fileStorageService";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ConfirmDelete from "components/Dialog/confirmDelete";

const ListFile = ({
  content,
  setListContent,
  listContent,
  setFileSelect,
  fileSelected,
  indexContent,
  confirmRemoveFile,
}) => {
  const dispatch = useDispatch();
  const [currentFileIndex, setCurrentFileIndex] = useState(null);
  const [openConfirmDeleteFile, setOpenConfirmDeleteFile] = useState(false);

  const handleConfirmRemoveFile = async () => {
    setOpenConfirmDeleteFile(false);
    if (confirmRemoveFile) {
      confirmRemoveFile(currentFileIndex);
      return;
    }
    try {
      const list = [...listContent];
      const file = list[indexContent].files[currentFileIndex];
      await FileStorageService.removeFile(file.caseAttachmentId, file.path);
      list[indexContent].files.splice(currentFileIndex, 1);
      if (fileSelected?.caseAttachmentId === file?.caseAttachmentId) {
        setFileSelect(null);
      }
      setListContent(list);
    } catch (error) {
      dispatch(Message.Error.Show("Error removing file"));
    }
  };

  const confirmDeleteFileDialog = (fileIdx) => {
    setCurrentFileIndex(fileIdx);
    setOpenConfirmDeleteFile(true);
  };
  const handleClickFile = (file) => {
    setFileSelect(file);
  };
  return (
    <Card.Body style={{ padding: "4px 0px 0px 1rem" }}>
      <Col>
        {!content.files?.length && (
          <Row><Col>No file attached</Col></Row>
        )}
        {content.files?.map((file, idx) => (
          <Row
            key={idx}
            className={`content-files mb-1 ${file.caseAttachmentId === fileSelected?.caseAttachmentId ? "is-selected": ""}`}
          >
            <Col xl={9} md={9} role="button" onClick={() => { handleClickFile(file) }} >
              <div className="text-truncate">
                <i className="pi pi-fw pi-file align-middle" />
                {file.fileName || file.name}
              </div>
            </Col>
            <Col xl={3} md={3} className="content-files-icon">
              {file.caseAttachmentId && (
                <i className="pi pi-fw pi-trash align-middle text-danger" role="button" onClick={() => confirmDeleteFileDialog(idx)} />
              )}

              {!file.caseAttachmentId && (
                <i className="pi pi-spin pi-spinner align-middle" />
              )}
            </Col>
          </Row>
        ))}
      </Col>
      <ConfirmDelete
        open={openConfirmDeleteFile}
        title={"Remove File"}
        text={"Are you sure you want to delete this file?"}
        cancel={() => setOpenConfirmDeleteFile(false)}
        onConfirm={handleConfirmRemoveFile}
      />
    </Card.Body>
  );
};

export default ListFile;
