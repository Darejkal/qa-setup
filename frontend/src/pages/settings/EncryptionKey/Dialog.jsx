import React, { useEffect, useMemo, useState } from "react";
import Textarea from "components/input/Textarea";
import InputEL from "components/input/Text";
import { useDispatch } from "react-redux";
import EncryptionKeyServices from "services/encryptionKeyServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { ENCRYPTION_MAX_LENGTH } from "helpers/constant";
import ActionDialog from "components/Dialog/actionDialog";
import { DEFAULT_ENCRYPTION_KEY } from "./constant";

export default function EncryptionKeyDialog({
  EncryptionKey,
  type,
  title,
  openDialog,
  onOk,
  onCancel,
}) {
  const dispatch = useDispatch();
  const [eKey, setEKey] = useState(DEFAULT_ENCRYPTION_KEY);
  const [validation, setValidation] = useState({
    name: "",
    public_key: "",
    private_key: "",
  });

  const onChange = (name, value) => {
    setEKey({
      ...eKey,
      [name]: value,
    });
  };

  const addParsedEncryptionKey = async (values) => {
    const res = await EncryptionKeyServices.create(values);
    try {
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: "Log Encryption Key",
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const editParsedEncryptionKey = async (values) => {
    try {
      const res = await EncryptionKeyServices.update(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const validForm = (formatEKey) => {
    let nextValidation = { name: "", public_key: "", private_key: "" };
    if (!formatEKey.name) {
      nextValidation = { ...nextValidation, name: "Name is required." };
    }

    if (formatEKey.name.length > 255) {
      nextValidation = {
        ...nextValidation,
        name: "The length of the name must be less than or equal to 255 characters.",
      };
    }

    if (!formatEKey.public_key) {
      nextValidation = {
        ...nextValidation,
        public_key: "Public Key is required.",
      };
    }
    if (!formatEKey.private_key) {
      nextValidation = {
        ...nextValidation,
        private_key: "Private Key is required.",
      };
    }
    setValidation(nextValidation);
    if (
      nextValidation.name ||
      nextValidation.public_key ||
      nextValidation.private_key
    ) {
      return false;
    }
    return true;
  };

  const onOkDialog = () => {
    if (!validForm(eKey)) return;
    switch (type) {
      case ActionType.Create:
        addParsedEncryptionKey(eKey);
        break;
      case ActionType.Edit:
        editParsedEncryptionKey(eKey);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog && EncryptionKey) {
      setEKey(EncryptionKey);
    } else {
      setEKey({
        name: "",
        value: [],
      });
    }
  }, [EncryptionKey, openDialog]);

  const clearError = () => {
    setValidation({ name: "", public_key: "", private_key: "" });
  };

  const close = () => {
    onCancel();
    clearError();
  };

  const isMultiline = useMemo(() => eKey.name.length > 50, [eKey.name]);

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
          change={(event) => onChange("name", event.target.value)}
          disabled={type === ActionType.Details}
          value={eKey.name}
          label="Name"
          widthLabel={100}
          name="name"
          placeholder="Name"
          multiline={isMultiline}
          error={!!validation.name}
          helperText={validation.name}
        />
        <Textarea
          change={(value) => onChange("public_key", value)}
          disabled={type === ActionType.Details}
          value={eKey.public_key}
          label="Public Key"
          helperText={validation.public_key}
          maxLength={ENCRYPTION_MAX_LENGTH}
        />
        <Textarea
          change={(value) => onChange("private_key", value)}
          disabled={type === ActionType.Details}
          value={eKey.private_key}
          label="Private Key"
          helperText={validation.private_key}
          maxLength={ENCRYPTION_MAX_LENGTH}
        />
      </div>
    </ActionDialog>
  );
}
