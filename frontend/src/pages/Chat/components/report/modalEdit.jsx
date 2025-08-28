import React from "react";
import { Button, Modal } from "react-bootstrap";
import QuillEditor from "./quillEditor";
import "react-quill/dist/quill.snow.css";
import "./quill.css";
import "../styles.scss";

export default function ModalEdit({ isShow, setIsShow, setting, setSetting }) {
  const [localReportStr, setLocalReportStr] = React.useState("");

  const setLocalData = (newData, localStorageKey = "reportStr") => {
    localStorage.setItem(localStorageKey, newData);
  };
  const handleCancel = () => {
    setLocalReportStr(setting.reportStr);
    setIsShow(false);
  };
  const confirmAction = () => {
    setSetting({ ...setting, reportStr: localReportStr });
    setLocalData(localReportStr);
    setIsShow(false);
  };

  React.useEffect(() => {
    if (isShow) {
      setLocalReportStr(setting.reportStr);
    }
  }, [isShow]);

  return (
    <Modal size={"xl"} show={isShow} onHide={handleCancel} backdrop="static">
      <Modal.Header className="d-flex justify-content-center flex-column">
        <Modal.Title as="h6">Report Editor</Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ height: "75vh", overflowY: "auto" }}>
        <QuillEditor
          str={localReportStr}
          setStr={(v, _dd, _e, instance) => {
            setLocalReportStr(v);
          }}
        />
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleCancel} className="rounded-pill">
          Close
        </Button>
        <Button className="rounded-pill" variant="primary" onClick={confirmAction}>
          Confirm
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
