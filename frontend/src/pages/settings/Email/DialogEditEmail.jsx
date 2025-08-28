import * as React from "react";
import debounce from "lodash/debounce";
import { useDispatch } from "react-redux";
import emailServices from "services/emailServices";
import AuditService from "services/auditServices";
import InputEL from "components/input/Text";
import InputPassword from "components/input/Password";
import SwitchInput from "components/input/Switch";
import NumberInput from "components/input/Number";
import { getData } from "helpers/responseServices";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { EMAIL_EMPTY } from "./constant";

export default function DialogEditEmail({ openDialog, type, dataEmail, title, handleCloseDialog, handleRefresh }) {
  const dispatch = useDispatch();
  const [data, setData] = React.useState(EMAIL_EMPTY);

  React.useEffect(() => {
    setData(dataEmail);
  }, [dataEmail]);

  const handleChangeTLS = (event) => {
    if (event.target.checked) {
      setData({ ...data, tls: 1 });
    } else setData({ ...data, tls: 0 });
  };

  const [errorHostName, setErrorHostName] = React.useState("");
  const [errorPort, setErrorPort] = React.useState("");
  const [errorUserName, setErrorUserName] = React.useState("");
  const [errorPassword, setErrorPassword] = React.useState("");

  const onchange = (event) => {
    const { name, value } = event.target;
    setData({ ...data, [name]: value });
    switch (name) {
      case "hostname":
        if (value) setErrorHostName("");
        else setErrorHostName("Host Name is required.");
        break;
      case "username":
        if (value) setErrorUserName("");
        else setErrorUserName("User Name is required.");
        break;
      case "password":
        if (value) setErrorPassword("");
        else setErrorPassword("Password is required.");
        break;
      default:
        break;
    }
  };

  const onchangePort = (value) => {
    setData({ ...data, port: typeof value === "number" ? value : null });
    if (value) {
      setErrorPort("");
    } else setErrorPort("Port is required.");
  };

  const invalidForm = (data) => {
    let isValid = true;
    if (!data.hostname) {
      setErrorHostName("Host Name is required.");
      isValid = false;
    }
    if (!data.port) {
      setErrorPort("Port is required.");
      isValid = false;
    }
    if (!data.username) {
      setErrorUserName("User Name is required.");
      isValid = false;
    }
    if (!data.password) {
      setErrorPassword("Password is required.");
      isValid = false;
    }
    if (isValid) {
      clearError();
    }
    return isValid;
  };

  const handelSave = debounce(async () => {
    clearError();
    const dataPushApi = {
      ...data,
      email_server_assignment_id: 1,
      username: data.username.trim(),
      description: data.description.trim(),
      hostname: data.hostname.trim(),
    };

    if (!invalidForm(dataPushApi)) return;

    if (dataPushApi.id) {
      try {
        const responsive = await emailServices.email.update(dataPushApi);
        const { isSuccess, errorMessage } = getData(responsive);
        if (isSuccess) {
          handleRefresh();
          setData(EMAIL_EMPTY);
          handleClose();
          dispatch(Message.Success.Edit(title));
          AuditService.addAModificationAudit({
            objectId: dataPushApi.id,
            objectName: dataPushApi.username,
            objectType: "Email",
          });
        } else dispatch(Message.Error.Edit(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    }

    if (!dataPushApi.id) {
      try {
        const responsive = await emailServices.email.create(dataPushApi);
        const { isSuccess, errorMessage } = getData(responsive);
        if (isSuccess) {
          handleRefresh();
          setData(EMAIL_EMPTY);
          handleClose();
          dispatch(Message.Success.Create(title));
          AuditService.addACreationAudit({
            objectName: dataPushApi.username,
            objectType: "Email",
          });
        } else dispatch(Message.Error.Create(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    }
  }, 500);

  const clearError = () => {
    setErrorHostName("");
    setErrorPort("");
    setErrorUserName("");
    setErrorPassword("");
  };

  const handleClose = () => {
    clearError();
    setData(dataEmail);
    handleCloseDialog();
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={type !== ActionType.Details ? handelSave : null}
      handleCancel={handleClose}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL value={data.hostname} label="Hostname" change={onchange} name="hostname" placeholder="Host Name" helperText={errorHostName} />
        <NumberInput
          value={data.port ? data.port : ""}
          label="Port"
          onChange={onchangePort}
          placeholder="Port"
          max={65535}
          min={1}
          helperText={errorPort}
        />
        <InputEL value={data.description} label="Description" change={onchange} name="description" placeholder="Description" />
        <InputEL value={data.username} label="Username" change={onchange} name="username" placeholder="Username" helperText={errorUserName} />
        <InputPassword value={data.password} label="Password" change={onchange} name="password" placeholder="Password" />
        {!!errorPassword && <span style={{ paddingLeft: "125px", color: "#d32f2f", fontSize: "13px" }}>{errorPassword}</span>}
        <SwitchInput label="TLS" change={handleChangeTLS} checked={!!data.tls} />
      </div>
    </ActionDialog>
  );
}
