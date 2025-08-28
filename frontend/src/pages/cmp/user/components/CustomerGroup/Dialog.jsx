import React, { useEffect, useState } from 'react';
import InputEL from 'components/input/Text';
import TextArea from 'components/input/Textarea';
import { htmlDecode } from 'helpers/string';
import { useDispatch } from 'react-redux';
import { ActionType } from 'components/Dialog/constant';
import { getData } from 'helpers/responseServices';
import CustomerGroupServices from 'services/customerGroupServices';
import AuditService from 'services/auditServices';
import ActionDialog from 'components/Dialog/actionDialog';
import { Message } from 'components/Dialog/utils';

export default function Dialog({ customer, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [newCustomerGroup, setNewCustomerGroup] = useState({
    name: '',
    description: '',
  });

  const [errorName, setErrorName] = React.useState(false);
  const [helperTextName, setHelperTextName] = React.useState('');

  const onChange = (event) => {
    setHelperTextName('');
    setErrorName(false);
    setNewCustomerGroup({
      ...newCustomerGroup,
      [event.target.name]: event.target.value,
    });
  };

  const addCustomer = async (values) => {
    try {
      const res = await CustomerGroupServices.addCustomerGroup(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: 'Customer Group',
        });
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  const editCustomer = async (values) => {
    try {
      const res = await CustomerGroupServices.editCustomerGroup(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: 'Customer Group',
        });
      } else {
        dispatch(Message.Error.Edit(errorMessage));
      }
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  const validForm = (formatNewCustomerGroup) => {
    clearError();
    if (!formatNewCustomerGroup.name) {
      setErrorName(true);
      setHelperTextName('Name is required.');
      return false;
    }
    return true;
  };

  const onOkDialog = () => {
    const formatNewCustomerGroup = {
      ...newCustomerGroup,
      name: newCustomerGroup.name.trim(),
    };

    if (!validForm(formatNewCustomerGroup)) return;
    switch (type) {
      case ActionType.Create:
        addCustomer(formatNewCustomerGroup);
        break;
      case ActionType.Edit:
        editCustomer(formatNewCustomerGroup);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      const formatNewCustomerGroup = {
        ...customer,
        name: htmlDecode(customer.name),
      };
      setNewCustomerGroup(formatNewCustomerGroup);
    }
  }, [customer, openDialog]);

  const clearError = () => {
    setErrorName(false);
    setHelperTextName('');
  };

  const close = () => {
    onCancel();
    clearError();
  };
  const handleDescChange = (value) => {
    const trimmedText = value.trim();
    setNewCustomerGroup({
      ...newCustomerGroup,
      description: trimmedText,
    });
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={type !== ActionType.Details ? onOkDialog : null}
      handleCancel={close}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {newCustomerGroup.name.length > 50 ? (
          <InputEL
            change={(event) => onChange(event)}
            disabled={type === ActionType.Details}
            value={newCustomerGroup.name}
            label="Name"
            name="name"
            placeholder="Enter Name"
            multiline
            helperText={helperTextName}
          />
        ) : (
          <InputEL
            change={(event) => onChange(event)}
            disabled={type === ActionType.Details}
            value={newCustomerGroup.name}
            label="Name"
            name="name"
            placeholder="Name"
            helperText={helperTextName}
          />
        )}
        <TextArea
          label="Description"
          placeholder="Description"
          disabled={type === ActionType.Details}
          value={newCustomerGroup.description}
          maxLength={500}
          change={handleDescChange}
        />
      </div>
    </ActionDialog>
  );
}
