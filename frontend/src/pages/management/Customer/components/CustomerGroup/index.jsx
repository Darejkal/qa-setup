import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { htmlDecode } from "helpers/string";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { USER_ROLE } from "configs";
import { ActionType } from "components/Dialog/constant";
import ActionColumn from "components/actionColumn/actionColumn";
import CustomerGroupServices from "services/customerGroupServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import { MENU } from "configs/menuNavbar";
import Dialog from "./Dialog";

export default function CustomerGroup({ openDialogGroupName, closeDialogGroupName }) {
  const title = MENU.Management.CustomerGroup;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const [isLoading, setIsLoading] = useState(false);
  const [customer, setCustomer] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const columns = useMemo(() => {
    return [
      {
        field: "id",
        headerName: "ID",
        headerAlign: "left",
        align: "left",
        width: 100,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "name",
        headerName: "Name",
        headerAlign: "left",
        align: "left",
        minWidth: 250,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row }) => {
          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.name)}>
              {htmlDecode(row.original.name)}
            </div>
          );
        },
      },
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
              <ActionColumn
                type={ActionType.Details}
                action={() => {
                  setCustomer(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              {canWrite() && (
                <ActionColumn
                  type={ActionType.Edit}
                  action={() => {
                    setCustomer(row.original);
                    setType(ActionType.Edit);
                    setOpenDialog(true);
                  }}
                />
              )}
              {canWrite() && (
                <ActionColumn
                  type={ActionType.Delete}
                  action={() => handleConfirmDelete(row.original.id, row.original.name)}
                  confirmText={`Do you want to delete this ${title}?`}
                  useAutoDialog
                />
              )}
            </div>
          );
        },
      },
    ];
  }, [canWrite]);
  const [listCustomerGroup, setListCustomerGroup] = useState([]);

  const getCustomersGroup = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await CustomerGroupServices.fetchAll({ page: 1, size: 100000 });
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListCustomerGroup(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    getCustomersGroup();
  }, [getCustomersGroup]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await CustomerGroupServices.deleteCustomerGroup(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getCustomersGroup();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Customer Group",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  return (
    <ActionDialog
      type={ActionType.None}
      open={openDialogGroupName}
      title={title}
      isShowDisplayOk={false}
      width="1000px"
      handleCancel={closeDialogGroupName}
      confirmText=""
    >
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listCustomerGroup}
                  isLoading={isLoading}
                  addAction={
                    canWrite()
                      ? () => {
                          setCustomer({
                            name: "",
                            description: "",
                          });
                          setType("create");
                          setOpenDialog(true);
                        }
                      : undefined
                  }
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Dialog
        title={title}
        customer={customer}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getCustomersGroup();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </ActionDialog>
  );
}
