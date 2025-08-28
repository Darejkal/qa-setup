import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Row, Col, InputGroup, Dropdown } from "react-bootstrap";

import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import UserService from "services/userService";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import UserDialog from "./userDialog";
import { TABLE_COLUMN } from "./Constant";
import ConfirmDialog from "components/Dialog/confirmDialog";
import { omit } from "lodash";
import { getUser } from "services/localStorage";

import "./styles.scss";

export default function UsersManage() {
  const [isOpenModal, setIsOpenModal] = React.useState(false);

  const user = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);
  const dispatch = useDispatch();

  const [selectId, setSelectId] = React.useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [isShowConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [isStatusChanging, setIsStatusChanging] = React.useState(false);
  const [listUser, setListUser] = useState([]);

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
              <span className="fw-semibold" style={{color: row.original.isActivated === 1 ? '#26bf94' : '#f5b849'}}>{ convertText (row.original.isActivated)}</span>
          )
          }
        </>
      );
    };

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
                type={ActionType.Delete}
                disabled={row.original.isSuperAdmin || !user.is_super_admin}
                action={() => handleConfirmDelete(row?.original?.userId)}
                useAutoDialog
                confirmText={`Do you want to delete this User?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);

  const fetListUser = async () => {
    try {
      setIsLoading(true);
      const res = await UserService.fetchAll();
      setListUser(res.data.data);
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

  const handleConfirmDelete = async (id) => {
    try {
      await UserService.deleteById(id);
      fetListUser();
      dispatch(Message.Success.Delete("User"));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const handleAdd = () => {
    setUserInfo(null);
    setOpenDialog(true);
  };

  return (
    <>
      <div className="dropdown">
        <button
          onClick={() => { setIsOpenModal(true) }}
          type="button"
          className="btn-wave waves-light no-caret dropdown-toggle btn btn-secondary-light"
          style={{ marginLeft: "10px" }}
        >
          <i className="ri-user-fill"></i>
        </button>
      </div>
      <Modal size={"lg"} show={isOpenModal} onHide={() => setIsOpenModal(false)} backdrop="static">
        <Modal.Header className="d-flex justify-content-center flex-column">
          <Modal.Title as="h6">Users Management</Modal.Title>
        </Modal.Header>

        <Modal.Body className="custom-scroll-modal">
          <Row>
            <Col xl={12}>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listUser} isLoading={isLoading} addAction={ user.is_super_admin ? handleAdd : null} buttonTitle="Invite" />
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button className="rounded-pill" variant="primary" onClick={() => setIsOpenModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      <UserDialog
        title="Invite User"
        userInfo={userInfo}
        openDialog={openDialog}
        onOk={() => {
          fetListUser();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
        fetchCustomerGroup={() => fetchCustomerGroup()}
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
