import * as React from 'react';
import { Form, Col } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import ActionDialog from 'components/Dialog/actionDialog';
import InputEL from 'components/input/Text';
import TextArea from "components/input/Textarea";
import { ROLE_DEFAULT } from './constants';
import { Message } from 'components/Dialog/utils';
import { ActionType } from 'components/Dialog/constant';
import roleServices from 'services/rolesService';
import './styles.scss';

export default function DialogRole({ title, type, openDialog, onOk, onCancel, roleSendToEdit }) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = React.useState(false);
  const [roleData, setRoleData] = React.useState(ROLE_DEFAULT);
  const [listPermission, setListPermission] = React.useState([]);
  const [nameError, setNameError] = React.useState("");
  const [allChecked, setAllChecked] = React.useState(false);
  const validateForm = () => {
    let isValid = true;
    if (!roleData.name?.length) {
      setNameError("Name is required.");
      isValid = false;
    }
    return isValid;
  };
  const onOkDialog = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    setIsLoading(true);
    try {
      const roleDataToSend = { ...roleData };
      let res;

      if (roleSendToEdit?.role_id) {
        res = await roleServices.ROLE.update(roleDataToSend);
      } else {
        res = await roleServices.ROLE.create(roleDataToSend);
      }
      if (res.status === 200) {
        onOk();
        clearError();
        dispatch(Message.Success.Show(roleSendToEdit?.role_id ? "Updated role success" : "Created role success"));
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
  const clearError = () => {
    setNameError("");
  };
  const close = () => {
    onCancel();
    setRoleData({ ...ROLE_DEFAULT });
    setIsLoading(false);
  };
  const handleCheckboxChange = (permissionId, event) => {
    const checked = event.target.checked;
    setRoleData((prevRoleData) => {
      const currentPermissionIds = prevRoleData?.permissionIds || [];
      let updatedPermissionIds = [...currentPermissionIds];

      if (checked) {
        if (!updatedPermissionIds.includes(permissionId)) {
          updatedPermissionIds.push(permissionId);
        }
      } else {
        updatedPermissionIds = updatedPermissionIds.filter((id) => id !== permissionId);
      }
      return { ...prevRoleData, permissionIds: updatedPermissionIds };
    });
  };
  const handleCheckAllChange = (event) => {
    const checked = event.target.checked;
    setAllChecked(checked); 

    setRoleData((prevRoleData) => {
      if (checked) {
        const allPermissionIds = listPermission.map(per => per.id); 
        return { ...prevRoleData, permissionIds: allPermissionIds };
      } else {
        return { ...prevRoleData, permissionIds: [] }; 
      }
    });
  };
  const getListPermission = async () => {
    const permissions = await roleServices.getPermissions();
    setListPermission(permissions);
  };
  React.useEffect(() => {
    if (!openDialog) return;

    if (type === ActionType.Edit && roleSendToEdit?.role_id && listPermission.length > 0) {
      const checkedPermissions = roleSendToEdit?.permissionList || [];

      const permissionIds = checkedPermissions.map(permission => {
        if (typeof permission === 'object' && permission !== null && permission.id) {
          return permission.id;
        } else if (typeof permission === 'number') {
          return permission;
        } else {
          return null;
        }
      }).filter(id => id !== null);

      setRoleData({
        name: roleSendToEdit?.role_name,
        description: roleSendToEdit?.description,
        permissionIds: permissionIds,
        role_id: roleSendToEdit?.role_id,
      });
      roleSendToEdit?.permissionList.length === listPermission.length ? setAllChecked(true) : setAllChecked(false);
    } else {
      setRoleData(ROLE_DEFAULT);
      setAllChecked(false);
    }
  }, [openDialog, type, roleSendToEdit, listPermission]);
  React.useEffect(() => {
    getListPermission();
  }, []);
  return (
    <ActionDialog
      size="xl"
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
              value={roleData?.name}
              helperText={nameError}
              change={(event) => { setRoleData({ ...roleData, name: event.target.value }); setNameError("") }}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>Description</Form.Label>
            <TextArea
              placeholder="Description"
              value={roleData?.description}
              change={(val) => { setRoleData({ ...roleData, description: val }) }}
              maxLength={1000}
            />
          </Col>
          <Col xl={12}>
              <Form.Label>Permission</Form.Label>
              <Form.Check
                type="checkbox"
                label="Select All"
                checked={allChecked}
                onChange={handleCheckAllChange}
                className="form-check-md d-flex"
                style={{ marginBottom: "1rem" }}
              />

            <div className="permission-grid">
              {listPermission.map((per) => (
                <Form.Check
                  key={per.id}
                  checked={roleData?.permissionIds?.includes(per.id)}
                  onChange={(event) => handleCheckboxChange(per.id, event)}
                  className="form-check-md d-flex"
                  label={per.name}
                />
              ))}
            </div>
          </Col>
        </div>
      </div>


    </ActionDialog>
  );
}