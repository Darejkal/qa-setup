import React, { useEffect, useMemo, useState } from "react";
import { Card, Col, Row, Form, Tab, Nav } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import RolesDefinition from "pages/rolesDefinition";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import UserService from "services/userService";
import roleServices from "services/rolesService";
import { Message } from "components/Dialog/utils";
import { ActionType } from "components/Dialog/constant";
import UserDialog from "./Dialog";
import { TABLE_COLUMN } from "./Constant";
import ConfirmDialog from "components/Dialog/confirmDialog";
import { omit } from "lodash";
import { getUser } from "services/localStorage";
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';
import './styles.scss';

export default function CustomerManagement() {
  const navigate = useNavigate();
  const user = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);
  if (!checkHasPermission(PERMISSIONS.READ_USERS)) {
    navigate(PATH_NAME.ERROR_403);
  }
  const dispatch = useDispatch();

  const [selectId, setSelectId] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetchRoles, setIsFetchRoles] = useState(false);
  const [userInfo, setUserInfo] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [isShowConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [isStatusChanging, setIsStatusChanging] = React.useState(false);
  const [listUser, setListUser] = React.useState([]);
  const [roleList, setRoleList] = React.useState([]);
  const openPopupChangeStatus = (id) => {
    setSelectId(id);
    setShowConfirmDialog(true);
  };
  const convertText = (value) => {
    if (value === 1) {
      return 'Activated'
    } else {
      return 'Inactivated '
    }
  };
  const handleAdmin = () => {
    dispatch(Message.Error.Show('Super admin cannot be Inactivated'));
  }
  const columns = useMemo(() => {
    const isActivatedColumn = TABLE_COLUMN.find((c) => c.field === "isActivated");
    isActivatedColumn.Cell = ({ row }) => {
      return (
        <>
          {!(!user.is_super_admin) ? (
            <Form.Check
              type="switch"
              className="form-check-md form-switch custom-form-check"
              id="switch-md"
              checked={row.original.isActivated}
              onChange={(e) => !(row.original.isSuperAdmin) ? openPopupChangeStatus(row?.original?.userId) : handleAdmin()}
            />
          ) : (
            <span className="fw-semibold" style={{ color: row.original.isActivated === 1 ? '#26bf94' : '#f5b849' }}>{convertText(row.original.isActivated)}</span>
          )
          }
        </>
      );
    };
    if (checkHasPermission(PERMISSIONS.WRITE_USERS) || user.is_super_admin) {
      return [
        ...TABLE_COLUMN,
        {
          field: "action",
          headerName: "Action",
          width: 100,
          headerAlign: "left",
          align: "left",
          disableColumnMenu: true,
          sortable: false,
          Cell: ({ row }) => {
            return (
              <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                <ActionColumn
                  type={ActionType.Edit}
                  disabled={row.original.isSuperAdmin}
                  action={() => {
                    setUserInfo(row.original);
                    setType(ActionType.Edit);
                    setOpenDialog(true);
                  }}
                />
                <ActionColumn
                  type={ActionType.Delete}
                  disabled={row.original.isSuperAdmin}
                  action={() => handleConfirmDelete(row?.original?.userId, row?.original?.emailAddress)}
                  useAutoDialog
                  confirmText={`Do you want to delete this User?`}
                />
              </div>
            );
          },
        },
      ];
    } else {
      return TABLE_COLUMN;
    }
    
  }, []);

  const fetListUser = async () => {
    try {
      setIsLoading(true);
      const res = await UserService.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListUser(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetListUser();
  }, []);

  const changeStatus = async () => {
    const foundUser = listUser.find((u) => u?.userId === selectId);
    if (foundUser) {
      setIsLoading(true);
      setIsStatusChanging(true);
      try {
        const getUser = await UserService.getProfile(selectId);
        const data = omit(getUser.data, ["groupPermissions", "groups", "permissions", "userPermissions"]);
        const profile = {
          ...data,
          isActivated: data.isActivated ? 0 : 1,
        };
        const res = await UserService.updateProfile({ roleIds: [], userInfo: profile });
        const { isSuccess } = getData(res);
        if (isSuccess) {
          foundUser.isActivated = profile.isActivated;
          setListUser(listUser);
          dispatch(Message.Success.Show("Update Success"));
        } else {
          dispatch(Message.Error.Show("Update Fail"));
        }
      } catch (error) {
        dispatch(Message.Error.Show("Error"));
      } finally {
        setIsStatusChanging(false);
        setShowConfirmDialog(false);
        setIsLoading(false);
      }
    }
    setShowConfirmDialog(false);
  };

  const handleConfirmDelete = async (id, email) => {
    try {
      const res = await UserService.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetListUser();
        dispatch(Message.Success.Delete("User"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const handleAdd = () => {
    setUserInfo(null);
    setType(ActionType.None);
    setOpenDialog(true);
  };
  const action = [
    {
      action: handleAdd,
      buttonTitle: 'Invite',
    }
  ];
  const fetchAllRoles = async () => {
    setIsFetchRoles(true);
    try {
      const response = await roleServices.ROLE.fetchAll();
      if (response.status === 200) {
        const data = response.data.data;
        const result = data.map((item) => {
          return {
            ...item,
            permissions: item.permissions.map((permission) => permission.name).join(", "),
            permissionList: item.permissions,
            value: item.role_id,
            label: item.role_name,
          }
        });
        setRoleList(result);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsFetchRoles(false);
    }
  };
  const handleRoleUpdated = () => {
    fetchAllRoles();
  };
  React.useEffect(() => {
    fetchAllRoles();
  }, []);
  return (
    <>
      <Pageheader title="User Management" />
      <Col xl={12} >
        <Card className="custom-card h-100">
          <Card.Body>
            <Tab.Container defaultActiveKey="roles" style={{ padding: 0 }}>
              <Nav
                variant="pills"
                className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block"
                id="myTab1"
                role="tablist"
                defaultActiveKey="first"
                style={{ width: "450px" }}
              >
                <Nav.Item>
                  <Nav.Link eventKey="roles" id="confirmed-tab" type="button">
                    <i className="las la-user-cog me-1 align-middle" style={{ fontSize: "1.05rem" }}></i>
                    Roles
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="users" id="order-tab" type="button">
                    <i className="las la-users me-1 align-middle" style={{ fontSize: "1.15rem" }}></i>
                    Users
                  </Nav.Link>
                </Nav.Item>
              </Nav>
              <Tab.Content className="tab-content" id="myTabContent">
                <Tab.Pane
                  className="tab-pane fade show  text-muted"
                  id="confirm-tab-pane"
                  eventKey="roles"
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                  tabIndex={0}
                  style={{ padding: 0 }}
                >
                  <RolesDefinition isLoading={isFetchRoles} roleList={roleList} onUpdated={handleRoleUpdated} />
                </Tab.Pane>
                <Tab.Pane
                  className="tab-pane fade text-muted"
                  id="order-tab-pane"
                  role="tabpanel"
                  eventKey="users"
                  aria-labelledby="home-tab"
                  tabIndex={0}
                  style={{ padding: 0 }}
                >
                  <BasicTable columns={columns} limit={50} data={listUser} isLoading={isLoading} actions={user.is_super_admin ? action : []} />
                </Tab.Pane>
              </Tab.Content>
            </Tab.Container>
          </Card.Body>
        </Card>
      </Col>
      <UserDialog
        title="Invite User"
        userInfo={userInfo}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          fetListUser();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
        fetchCustomerGroup={() => fetchCustomerGroup()}
        roleList={roleList}
      />
      <ConfirmDialog
        isLoading={isStatusChanging}
        open={isShowConfirmDialog}
        handleCancel={() => setShowConfirmDialog(false)}
        confirmAction={changeStatus}
        isShowBody={false}
        confirm={{
          isIconHeader: true,
          iconHeader: "bi bi-exclamation-circle",
          title: "Change status",
          content: "Do you really want to change status",
        }}
        size="sm"
      />
    </>
  );
}
