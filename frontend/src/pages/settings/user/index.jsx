import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { roleSelector } from "stores/selectors/auth.selector";
import UserService from "services/userService";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import { hasChangeRole } from "helpers/canAction";
import { USER_ROLE } from "configs";
import ActionColumn from "components/actionColumn/actionColumn";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import { COLUMNS, USER_EMPTY } from "./constant";
import UserDialog from "./Dialog";

const User = () => {
  const title = MENU.Settings.User;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR].includes(role);
  }, [role]);
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [listUser, setListUser] = useState([]);
  const [columns, setColumns] = useState([]);
  const [type, setType] = useState("");

  useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      const params = { page: 1, size: 10000 };
      try {
        const response = await UserService.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListUser(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally {
        setIsLoading(false);
      }
    }
    fetchListServer();

    const updateColumns = [...COLUMNS];
    canWrite() &&
      updateColumns.push({
        field: 'action',
        headerName: 'Action',
        width: 120,
        headerAlign: 'left',
        align: 'left',
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div style={{ display: "flex", gap: '8px', justifyContent: 'center' }} >
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setType(ActionType.Edit);
                  openPopupEdit(row);
                }}
              />
              {hasChangeRole(row.original.name) && (
                <ActionColumn
                  type={ActionType.Delete}
                  action={() =>
                    confirmDeleteUser(row.original.id, row.original.name)
                  }
                  confirmText={`Do you want to delete this ${title}?`}
                  useAutoDialog
                />
              )}
            </div>
          );
        },
      });
    setColumns(updateColumns);
  }, [canWrite, refresh]);

  const confirmDeleteUser = async (id, name) => {
    try {
      const responsive = await UserService.deleteById(id);
      const { isSuccess, errorMessage } = getData(responsive);
      if (isSuccess) {
        setRefresh(!refresh);
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "User",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const [showPopupEdit, setShowPopupEdit] = useState(false);
  const [dataEdit, setDataEdit] = useState(USER_EMPTY);
  const openPopupEdit = (row) => {
    setDataEdit(row.original);
    setShowPopupEdit(true);
  };
  const openPopupAdd = () => {
    setDataEdit(USER_EMPTY);
    setShowPopupEdit(true);
    setType(ActionType.Create);
  };

  return (
    <React.Fragment>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listUser}
                  isLoading={isLoading}
                  addAction={canWrite() ? () => openPopupAdd() : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <UserDialog
        title={title}
        dataUser={dataEdit}
        type={type}
        openDialog={showPopupEdit}
        onOk={() => {
          setShowPopupEdit(false);
          setRefresh(!refresh);
        }}
        onCancel={() => {
          setShowPopupEdit(false);
        }}
      />
    </React.Fragment>
  );
};

export default User;
