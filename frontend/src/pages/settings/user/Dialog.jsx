import React, { useEffect, useState } from "react";
import InputEL from "components/input/Text";
import Password from "components/input/Password";
import sha512 from "crypto-js/sha512";
import { useDispatch } from "react-redux";
import UserService from "services/userService";
import AuditService from "services/auditServices";
import { AND, regexEmail } from "helpers/string";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import validate from "helpers/validate";
import { ROLES_NOT_ADMIN } from "configs/userRole";
import { hasChangeRole } from "helpers/canAction";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import { TextButton } from "helpers/textButton";
import { USER_EMPTY } from "./constant";

export default function UserDialog({
  dataUser,
  type,
  title,
  openDialog,
  onOk,
  onCancel,
}) {
  const dispatch = useDispatch();
  const [data, setData] = useState(USER_EMPTY);
  const [changePassword, setChangePassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorConfirmPassword, setErrorConfirmPassword] = useState(false);

  const onChange = (value, name) => {
    if (name !== "roleId") {
      value = value.trim();
    }
    if (name === "name") {
      setHelperTextName("");
      setErrorPassword("");
    }
    if (name === "email") {
      setHelperTextEmail("");
    }
    setData({
      ...data,
      [name]: value,
    });
  };

  const addUser = async (values) => {
    try {
      const res = await UserService.create({
        ...values,
        password: sha512(values.password).toString(),
      });
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: "User",
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const editUser = async (values) => {
    const newPassword = values.password
      ? sha512(values.password).toString()
      : undefined;
    try {
      const res = await UserService.update({
        ...values,
        password: newPassword,
      });
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: "User",
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const [helperTextName, setHelperTextName] = useState("");
  const [helperTextEmail, setHelperTextEmail] = useState("");

  const isValidFormBeforeSave = () => {
    const hasValidName = checkValidName();
    const hasValidEmail = checkValidEmail();
    if (data.id && !data.password && !confirmPassword) {
      return AND(hasValidName, hasValidEmail);
    }
    const hasValidPassword = checkValidPass();
    return AND(hasValidName, hasValidEmail, hasValidPassword);
  };

  const onOkDialog = () => {
    if (!isValidFormBeforeSave()) return;
    clearError();
    switch (type) {
      case ActionType.Create:
        addUser(data);
        break;
      case ActionType.Edit:
        editUser(data);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      setData({
        id: dataUser.id,
        name: dataUser.name,
        roleId: dataUser.roleId,
        email: dataUser.email,
      });
      setChangePassword(type === ActionType.Create);
    }
  }, [dataUser, openDialog, type]);

  const clearError = () => {
    setHelperTextName("");
    setHelperTextEmail("");
    setErrorPassword("");
    setErrorConfirmPassword(false);
  };

  const close = () => {
    onCancel();
    clearError();
    setConfirmPassword("");
  };

  const onchangePassword = (value) => {
    setData({ ...data, password: value });
    setErrorPassword("");
    setErrorConfirmPassword(false);
  };

  const onchangeConfirmPassword = (value) => {
    setConfirmPassword(value);
    setErrorPassword("");
    setErrorConfirmPassword(false);
  };

  const checkValidEmail = () => {
    const { email } = data;
    let msg = "";

    if (email.trim() === "") msg = "Email is required.";
    else if (!regexEmail(email)) msg = "Email is invalid.";

    setHelperTextEmail(msg);
    return !msg;
  };

  const checkValidName = () => {
    const { name } = data;
    let msg = "";
    const { length } = name.trim();
    if (length === 0) msg = "User name is required.";
    else if (length < 3 || length > 100)
      msg = "User name must be from 3 to 100 characters long.";

    setHelperTextName(msg);
    return !msg;
  };

  const checkValidPass = () => {
    const { name, password } = data;
    const { isValid, errorMessage } = validate.validPassword(
      name,
      password ?? ""
    );
    const msgCheckConfirm =
      password && password?.trim() !== confirmPassword.trim()
        ? "Password and Confirm Password is not matched."
        : "";
    const msg = isValid ? msgCheckConfirm : errorMessage;
    setErrorPassword(msg);
    setErrorConfirmPassword(!msgCheckConfirm);
    return !msg;
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={type !== ActionType.Details ? onOkDialog : null}
      handleCancel={close}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          disabled={type === ActionType.Edit}
          change={(e) => onChange(e.target.value, "name")}
          value={data.name}
          label="User Name *"
          widthLabel={130}
          placeholder="Enter User Name"
          error={!!helperTextName}
          helperText={helperTextName}
          maxLength={100}
        />
        <InputEL
          change={(e) => onChange(e.target.value, "email")}
          disabled={type === ActionType.Details}
          value={data.email}
          label="Email *"
          widthLabel={130}
          placeholder="Enter Email "
          error={!!helperTextEmail}
          helperText={helperTextEmail}
          maxLength={100}
        />
        {hasChangeRole(data.name) && (
          <SelectionAutoComplete
            value={ROLES_NOT_ADMIN.find((role) => role.value === data.roleId)}
            options={ROLES_NOT_ADMIN}
            onChange={(role) => onChange(role.value, "roleId")}
            label="Role"
            widthLabel={130}
          />
        )}
        {!changePassword && (
          <TextButton
            style={{
              float: "right",
              cursor: "pointer",
              fontSize: "13px",
              color: "#014897",
            }}
            onClick={() => setChangePassword(true)}
          >
            Change password
          </TextButton>
        )}
        {changePassword && (
          <>
            <Password
              value={data.password}
              label="Password"
              change={(event) => onchangePassword(event.target.value)}
              error={!!errorPassword}
              placeholder="Password"
              disabled={type === ActionType.Details}
              widthLabel={130}
              autoComplete="off"
            />
            <Password
              change={(event) => onchangeConfirmPassword(event.target.value)}
              disabled={type === ActionType.Details}
              value={confirmPassword}
              label="Confirm Password "
              widthLabel={130}
              placeholder="Confirm Password"
              error={errorConfirmPassword}
              autoComplete="off"
            />
            {!!errorPassword && (
              <div
                style={{
                  color: "#d32f2f",
                  fontSize: "13px",
                  padding: "12px 0 0 8px",
                }}
              >
                {errorPassword}
              </div>
            )}
          </>
        )}
      </div>
    </ActionDialog>
  );
}
