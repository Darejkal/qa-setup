import * as React from 'react';
import { useDispatch } from 'react-redux';
import { ActionType } from 'components/Dialog/constant';
import ActionDialog from 'components/Dialog/actionDialog';
import { Message } from 'components/Dialog/utils';
import UserService from 'services/userService';
import InputMultiple, { ValidatorType } from 'components/input/InputMultiple';

export default function userDialog({ userInfo, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [emails, setEmails] = React.useState([]);
  const [helperTextEmail, setHelperTextEmail] = React.useState('');

  const onChange = (values) => {
    setEmails(values);
  };
  const validForm = (emails) => {
    if (!emails?.length) {
      setHelperTextEmail('Please input at least 1 email.');
      return false;
    }
    return true;
  };

  const onOkDialog = async () => {
    if (!validForm(emails)) return;
    try {
      await UserService.create({ emailAddresses: emails.join(',')});
      onOk();
      clearError();
      dispatch(Message.Success.Create(title));
    } catch (error) {
      if (error.response && error.response.status === 500) {
        onOk();
        clearError();
        dispatch(Message.Error.Create(error.response.data.message))
      } else {
        // Xử lý các loại lỗi khác
      }
    } finally {
      
    }
  };

  // TODO: Handle show user data
  React.useEffect(() => {
    if (openDialog) {
      setEmails([]);
    }
  }, [openDialog]);


  const clearError = () => {
    setHelperTextEmail('');
  };

  const close = () => {
    onCancel();
    clearError();
  };

  return (
    <ActionDialog
      open={openDialog}
      title='Invite User'
      type={ActionType.None}
      confirmText="Invite"
      handleConfirm={onOkDialog}
      handleCancel={close}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputMultiple
          change={(value) => onChange(value)}
          validatorType={ValidatorType.EMAIL}
          placeholder="Type and press enter to add multiple email"
          value={emails}
          type={type}
          helperText={helperTextEmail}
        />
      </div>
    </ActionDialog>
  );
}
