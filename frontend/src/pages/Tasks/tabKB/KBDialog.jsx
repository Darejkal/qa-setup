import * as React from "react";
import { Col, Row, Card, Form } from "react-bootstrap";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import TextArea from "components/input/Textarea";
import { KB_DEFAULT } from "../constants";
import tasksServices from "services/tasksServices";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";

export default function DialogKB({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  kbId,
}) {
  const [nameError, setNameError] = React.useState("");
  const [KBData, setKBData] = React.useState(KB_DEFAULT);
  const [isLoading, setIsLoading] = React.useState(false);
  const { id } = useParams();
  const dispatch = useDispatch();

  const validateForm = () => {
    let isValid = true;
    if (!KBData.name?.length) {
      setNameError("Name is required.");
      isValid = false;
    }
    return isValid;
  };

  const clearError = () => {
    setNameError("");
  };

  const onOkDialog = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsLoading(true);
    try {
      const kbDataToSend = { ...KBData, taskId: Number(id) };
      let res;
      if (kbId) {
        res = await tasksServices.KB.update(kbDataToSend);
      } else {
        res = await tasksServices.KB.create(kbDataToSend);
      }
      if (res.status === 200) {
        onOk();
        clearError();
        dispatch(Message.Success.Show(kbId ?"Updated knowledge base success" : "Created knowledge base success"));
      } else {
        dispatch(Message.Error.Create('Something went wrong'));
      }
    } catch (err) {
      if (err?.response?.data?.message) {
        dispatch(Message.Error.Show(err.response.data.message));
      } else {
        dispatch(Message.Error.Show("An error occurred. Please try again later."));
      }
    } finally {
      setIsLoading(false);

    }
  };
  const fetchKBById = async () => {
    setIsLoading(true);
    try {
      const res = await tasksServices.KB.fetchById(kbId);
      const { data } = getData(res);
      setKBData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (!openDialog) return;
    if (type === ActionType.Edit && kbId) {
      fetchKBById();
    } else {
      setKBData({ name: '', description: ''});
    }
  }, [openDialog, type, kbId]);

  const close = () => {
    setKBData(KB_DEFAULT);
    clearError();
    onCancel();
  };

  return (
    <ActionDialog
      size="md"
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={onOkDialog}
      handleCancel={close}
      className="custom-case-dialog"
      isLoading={isLoading}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Form.Label>
              Name <span style={{ color: "red" }}>*</span>
            </Form.Label>
            <InputEL
              placeholder="Enter Name..."
              value={KBData?.name}
              helperText={nameError}
              change={(event) => { setKBData({ ...KBData, name: event.target.value }) }}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>Description</Form.Label>
            <TextArea
              placeholder="Description"
              value={KBData?.description}
              change={(val) => { setKBData({ ...KBData, description: val }) }}
              maxLength={1000}
            />
          </Col>
        </div>
      </div>
    </ActionDialog>
  );
}
