import * as React from "react";
import { Col, Row, Card, Form } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import TextArea from "components/input/Textarea";
import { TASK_DEFAULT, ACTION_LIST } from "./constants";
import tasksServices from "services/tasksServices";
import { ActionType } from "components/Dialog/constant";

export default function DialogTask({
  openDialog,
  onOk,
  onCancel,
  taskSelect,
}) {
  const [nameError, setNameError] = React.useState("");
  const [taskData, setTaskData] = React.useState(TASK_DEFAULT);
  const [isLoading, setIsLoading] = React.useState(false);

  const dispatch = useDispatch();

  const validateForm = () => {
    let isValid = true;
    if (!taskData.name?.length) {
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
      const taskDataToSend = { ...taskData };
      if (taskDataToSend.action) {
        taskDataToSend.action = JSON.stringify(taskDataToSend.action);
      }
      let res;

      if (taskSelect.id) {
        res = await tasksServices.TASK.update(taskDataToSend);
      } else {
        res = await tasksServices.TASK.create(taskDataToSend);
      }

      if (res.status === 200) {
        onOk();
        clearError();
        dispatch(Message.Success.Show(taskSelect.id ? "Updated task success" : "Created task success")); // Message tùy theo action
      } else {
        dispatch(Message.Error.Create('Something went wrong'));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.data?.message) {
        dispatch(Message.Error.Show(err.response.data.message));
      } else {
        dispatch(Message.Error.Show("An error occurred. Please try again later."));
      }
    } finally {
      setIsLoading(false);
      
    }
  };
  React.useEffect(() => {
    if (taskSelect.id) {
      console.log(taskSelect);
      const action = taskSelect.action.includes('GEN_SQL') ? ['GEN_SQL'] : (taskSelect.action.includes('GEN_DBT')?['GEN_DBT']:[]);
      setTaskData({...taskSelect, action: action});
    } else {
      setTaskData({ name: '', description: '', action: [] });
    }
  }, [taskSelect]);

  const close = () => {
    setTaskData(TASK_DEFAULT)
    clearError();
    onCancel();
  };
  const handleCheckboxChange = (actionName, event) => {
    const currentActions = [...taskData.action];

    if (event.target.checked) {
      if (!currentActions.includes(actionName)) {
        currentActions.push(actionName);
      }
    } else {
      const index = currentActions.indexOf(actionName);
      if (index > -1) {
        currentActions.splice(index, 1);
      }
    }
    setTaskData({ ...taskData, action: currentActions });
  };

  return (
    <ActionDialog
      size="md"
      type={taskSelect.id ? ActionType.Edit : ActionType.Create}
      open={openDialog}
      title={'Task'}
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
              value={taskData?.name}
              helperText={nameError}
              change={(event) => { setTaskData({ ...taskData, name: event.target.value }) }}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>Description</Form.Label>
            <TextArea
              placeholder="Description"
              value={taskData?.description}
              change={(val) => { setTaskData({ ...taskData, description: val }) }}
              maxLength={1000}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>Action</Form.Label>
            {ACTION_LIST.map((action) => (
              <Form.Check
                key={action.value}
                checked={taskData?.action?.includes(action.value)}
                onChange={(event) => handleCheckboxChange(action.value, event)}
                className="form-check-md d-flex"
                label={action.label}
              />
            ))}
          </Col>
        </div>
      </div>
    </ActionDialog>
  );
}
