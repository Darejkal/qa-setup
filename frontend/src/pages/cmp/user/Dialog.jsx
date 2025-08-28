import * as React from 'react';
import { Form, Col } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { getData } from 'helpers/responseServices';
import ActionDialog from 'components/Dialog/actionDialog';
import { ActionType } from 'components/Dialog/constant';
import { Message } from 'components/Dialog/utils';
import UserService from 'services/userService';
import roleServices from 'services/rolesService';
import InputMultiple, { ValidatorType } from 'components/input/InputMultiple';
import MultipleSelectionAutoComplete from 'components/input/MultipleSelectionAutoComplete';
import { USER_DEFAULT } from './Constant';
import InputEL from 'components/input/Text';

export default function CustomerDialog({ title, type, openDialog, onOk, onCancel, roleList, userInfo }) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = React.useState(false);
  const [emails, setEmails] = React.useState([]);
  const [userLocal, setUserLocal] = React.useState(USER_DEFAULT || {});
  const [selectedRoles, setSelectedRoles] = React.useState([]);

  const [helperTextEmail, setHelperTextEmail] = React.useState('');
  const onChange = (values) => {
    setEmails(values);
    setUserLocal({ ...userLocal, emailAddresses: values });
  };

  const handleRoleChange = (values) => {
    setSelectedRoles(values);
    const roleIds = values.map(role => role.id);
    setUserLocal({ ...userLocal, roleIds: roleIds });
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
    setIsLoading(true);
    try {
      let response;
      if (userLocal.userId) {
        response = await roleServices.USER_ROLE.update({
          roleIds: userLocal.roleIds,
          userId: userLocal.userId
        })
      } else {
        response = await UserService.create({
          emailAddresses: userLocal.emailAddresses.join(','),
          roleIds: userLocal.roleIds,
        });
      }
      const { isSuccess, errorMessage } = getData(response);

      if (isSuccess) {
        onOk();
        clearError();
        dispatch(Message.Success.Create(title));
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }

    } catch (error) {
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
    if (!openDialog) return;

    if (type === ActionType.Edit && userInfo) {
      const userInfoRoleIds = userInfo.roles?.map(role => role.role_id) || [];
      const preselectedRoles = roleList.filter(role => userInfoRoleIds.includes(role.role_id));
      setSelectedRoles(preselectedRoles);
      setEmails(userInfo.emailAddress ? [userInfo.emailAddress] : []);
      setUserLocal({ roleIds: userInfoRoleIds, userId: userInfo.userId, emailAddresses: userInfo.emailAddress ? [userInfo.emailAddress] : [] });
    } else {
      setSelectedRoles([]);
      setEmails([]);
      setUserLocal(USER_DEFAULT);
    }
  }, [openDialog, type, userInfo, roleList]);

  const clearError = () => {
    setHelperTextEmail('');
  };

  const close = () => {
    onCancel();
    setSelectedRoles([]);
    clearError();
  };
  return (
    <ActionDialog
      size="xl"
      type={type}
      open={openDialog}
      title={userInfo ? 'User' : title}
      confirmText={userInfo ? "Update" : "Invite"}
      handleConfirm={onOkDialog}
      handleCancel={close}
      isLoading={isLoading}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Form.Label>
              Emails <span style={{ color: "red" }}>*</span>
            </Form.Label>
            {userInfo ?
              <InputEL value={userInfo?.emailAddress} disabled={userInfo.emailAddress} /> :
              (<InputMultiple
                change={(value) => onChange(value)}
                validatorType={ValidatorType.EMAIL}
                placeholder="Type and press enter to add multiple email"
                value={emails}
                type={type}
                helperText={helperTextEmail}
              />)
            }

          </Col>
          <Col xl={12}>
            <Form.Label>Roles</Form.Label>
            <MultipleSelectionAutoComplete
              value={selectedRoles}
              options={roleList}
              onChange={(values) => handleRoleChange(values)}
              getOptionLabel={(option) => option.name}
              getOptionValue={(option) => option.id}
              placeholder="Select roles"
            />
          </Col>

        </div>
      </div>
    </ActionDialog>
  );
}
