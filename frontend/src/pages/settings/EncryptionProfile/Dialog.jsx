import React, { useEffect, useState } from "react";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import SwitchInput from "components/input/Switch";
import { useDispatch } from "react-redux";
import EncryptionProfileServices from "services/encryptionProfileServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import CustomMultipleAutoComplete from "components/input/MultipleSelectionAutoComplete";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";

export default function EncryptionProfileDialog({ EncryptionProfile, title, listEncryptionKey, fields, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [profile, setProfile] = useState({});

  const onChange = (name, value) => {
    setProfile({
      ...profile,
      [name]: value,
    });
  };

  const addProfile = async (values) => {
    const res = await EncryptionProfileServices.create(values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      onOk();
      clearError();
      dispatch(Message.Success.Create(title));
      AuditService.addACreationAudit({
        objectName: values.name,
        objectType: "Log Encryption Profile",
      });
    } else dispatch(Message.Error.Create(errorMessage));
  };

  const editProfile = async (values) => {
    const res = await EncryptionProfileServices.update(values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      onOk();
      clearError();
      dispatch(Message.Success.Edit(title));
      AuditService.addAModificationAudit({
        objectId: values.id,
        objectName: values.name,
        objectType: "Log Encryption Profile",
      });
    } else dispatch(Message.Error.Edit(errorMessage));
  };

  const validForm = (formatProfile) => {
    let check = true;
    if (!formatProfile.name.trim()) {
      setHelperTextName("Name is required.");
      check = false;
    }
    if (!formatProfile.parsed_object_fields.trim()) {
      setHelperTextField("Object Fields is required.");
      check = false;
    }
    if (!formatProfile.encryption_key_id) {
      setHelperTextNameKey("Encryption Key is required.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    const formatProfile = {
      ...profile,
      parsed_object_fields: profile?.parsed_object_fields.join(","),
      encryption_key_id: encryptionKey?.id || null,
    };

    if (!validForm(formatProfile)) return;
    switch (type) {
      case ActionType.Create:
        addProfile(formatProfile);
        break;
      case ActionType.Edit:
        editProfile(formatProfile);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog && EncryptionProfile) {
      setProfile({
        ...EncryptionProfile,
        parsed_object_fields: EncryptionProfile?.parsed_object_fields?.split(",") || [""],
      });
      const index = listEncryptionKey.findIndex((item) => item.id === EncryptionProfile.encryption_key_id);
      setEncryptionKey(listEncryptionKey[index]);
    } else {
      setProfile({
        name: "",
        active: 0,
        encryption_key_id: null,
        encryption_key_name: "",
        parsed_object_fields: [""],
      });
      setEncryptionKey({ id: null, label: "Name Encryption" });
    }
  }, [EncryptionProfile, listEncryptionKey, openDialog]);

  const clearError = () => {
    setHelperTextName("");
    setHelperTextNameKey("");
    setHelperTextName("");
    setHelperTextField("");
  };

  const close = () => {
    onCancel();
    clearError();
  };
  const [helperTextNameKey, setHelperTextNameKey] = React.useState("");
  const [helperTextName, setHelperTextName] = React.useState("");
  const [helperTextField, setHelperTextField] = React.useState("");
  const [ruleSelected, setRuleSelected] = useState([]);

  useEffect(() => {
    if (Array.isArray(profile.parsed_object_fields) && fields.length > 0) {
      const rules = [];
      profile.parsed_object_fields.forEach((rule) => {
        const findRule = fields.find((i) => i.label === rule);
        findRule && rules.push(findRule);
      });
      setRuleSelected(rules);
    }
  }, [fields, profile.parsed_object_fields]);

  const [encryptionKey, setEncryptionKey] = React.useState({});

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleConfirm={type !== ActionType.Details ? onOkDialog : null} handleCancel={close}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={(event) => onChange("name", event.target.value)}
          disabled={type === ActionType.Details}
          value={profile.name}
          label="Name"
          name="name"
          placeholder="Name"
          helperText={helperTextName}
        />
        <SwitchInput
          disabled={type === ActionType.Details}
          label="Active"
          checked={!!profile.active}
          change={(event) =>
            setProfile({
              ...profile,
              active: event.target.checked ? 1 : 0,
            })
          }
        />

        <CustomMultipleAutoComplete
          disabled={type === ActionType.Details}
          value={ruleSelected}
          options={fields}
          onChange={(value) =>
            setProfile({
              ...profile,
              parsed_object_fields: value.map((i) => i.label),
            })
          }
          menuPlacement="bottom"
          label="Combination Field"
          helperText={helperTextField}
        />

        <SelectionAutoComplete
          disabled={type !== ActionType.Create}
          label="Encryption Key"
          value={encryptionKey}
          options={listEncryptionKey}
          onChange={(value) => {
            setEncryptionKey(value);
            setProfile({ ...profile, encryption_key_id: value.id });
          }}
          helperText={helperTextNameKey}
        />
      </div>
    </ActionDialog>
  );
}
