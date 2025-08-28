import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { getData } from "helpers/responseServices";
import AssetServices from "services/assetServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import { ASSET_DEFAULT } from "../constant";
import NetWorkInterface from "./NetWorkInterface";
import General from "./General";
import CustomProperties from "./CustomProperties";

const validateForm = (formState) => {
  let validation = {};
  if (!formState.given_name.trim()) {
    validation = { ...validation, given_name: "Given Name is required." };
  }

  let isValid = false;
  if (Object.keys(validation).length > 0) {
    isValid = Object.values(validation).every((e) => !e);
  } else {
    isValid = true;
  }
  return [isValid, validation];
};

export default function AssetDialog({ customer, customerId, title, asset, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [editAsset, setEditAsset] = useState(ASSET_DEFAULT);
  const [validation, setValidation] = useState({});

  const onChange = (value, field) => {
    const newFormData = {
      ...editAsset,
      [field]: value,
    };
    const [, validationData] = validateForm(newFormData);
    setValidation({ ...validation, [field]: validationData[field] });
    setEditAsset(newFormData);
  };

  const add = async (values) => {
    try {
      const res = await AssetServices.add(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.given_name,
          objectType: `Customer ${customer.name} - Asset`,
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show());
    }
  };

  const edit = async (values) => {
    try {
      const res = await AssetServices.edit(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        close();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.given_name,
          objectType: `Customer ${customer.name} - Asset`,
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show());
    }
  };

  const onOkDialog = () => {
    const [isValid, validationData] = validateForm(editAsset);
    setValidation(validationData);
    if (!isValid) return;

    const formatEditAsset = {
      id: editAsset.id,
      customer: Number(customerId),
      domain: editAsset.domain ? editAsset.domain.trim() : null,
      mac_address: editAsset.mac_address,
      ip_address: editAsset.ip_address,
      netbios_name: editAsset.netbios_name,
      dns_name: editAsset.dns_name,
      given_name: editAsset.given_name ? editAsset.given_name.trim() : null,
      operating_system: editAsset.operating_system,
      category: editAsset.category ? editAsset.category.trim() : null,
      location: editAsset.location ? editAsset.location.trim() : null,
      business_owner: editAsset.business_owner ? editAsset.business_owner.trim() : null,
      business_owner_contact: editAsset.business_owner_contact ? editAsset.business_owner_contact.trim() : null,
      technical_owner: editAsset.technical_owner ? editAsset.technical_owner.trim() : null,
      technical_owner_contact: editAsset.technical_owner_contact ? editAsset.technical_owner_contact.trim() : null,
      description: editAsset.description ? editAsset.description.trim() : null,
      retention: editAsset.retention,
      custom_name: editAsset.custom_name,
      custom_type: editAsset.custom_type,
      custom_value: editAsset.custom_value,
    };

    switch (type) {
      case ActionType.Create:
        add(formatEditAsset);
        break;
      case ActionType.Edit:
        edit(formatEditAsset);
        break;
      default:
        break;
    }
  };

  React.useEffect(() => {
    if (openDialog) {
      setEditAsset(asset);
    }
  }, [asset, openDialog]);

  const close = () => {
    setValidation({});
    onCancel();
  };

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleCancel={close} handleConfirm={type !== ActionType.Details ? onOkDialog : null}>
      <NetWorkInterface type={type} onChange={onChange} data={editAsset} />

      <General type={type} onChange={onChange} data={editAsset} validation={validation} />

      <CustomProperties type={type} onChange={onChange} data={editAsset} />
    </ActionDialog>
  );
}
