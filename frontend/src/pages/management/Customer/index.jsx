import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { PATH_NAME } from "configs";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import CustomerService from "services/customerServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import CustomerGroupServices from "services/customerGroupServices";
import { MENU } from "configs/menuNavbar";
import CustomerDialog from "./Dialog";
import { CUSTOMER_COLUMN } from "./Constant";
import { CLICK_HOUSE_BACKUP_AFTER_DEFAULT, MINIO_CLEAR_AFTER_DEFAULT } from "./components/CustomerDetail/contant";

export default function CustomerManagement() {
  const title = MENU.Management.Customer;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [customer, setCustomer] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const columns = useMemo(() => {
    return [
      ...CUSTOMER_COLUMN,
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
              <ActionColumn type={ActionType.Details} action={() => gotoDetailPage(row.original)} />
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setCustomer(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.name)}
                useAutoDialog
                confirmText={`Do you want to delete this ${title}?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const [listCustomerManagement, setListCustomerManagement] = useState([]);

  const getCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await CustomerService.fetchAll({ page: 1, size: 100000 });
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        const tmp = data;
        const result = tmp.map((item) => ({
          id: item.id,
          name: item.name,
          email: item.email,
          group_name: item.customer_group?.name,
          groupid: item.groupid,
        }));
        setListCustomerManagement(result);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  const gotoDetailPage = (row) => {
    navigate(`${PATH_NAME.MANAGEMENT_CUSTOMER_DETAIL}?id=${row.id}`);
  };
  useEffect(() => {
    getCustomers();
    fetchCustomerGroup();
  }, [getCustomers]);

  const [customerGroupList, setCustomerGroupList] = React.useState([]);
  const fetchCustomerGroup = React.useCallback(async () => {
    try {
      const res = await CustomerGroupServices.fetchAll({ page: 1, size: 10000 });
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        const tmpCustomerGroup = data.map((item) => ({
          id: item.id,
          label: item.name,
        }));
        setCustomerGroupList(tmpCustomerGroup);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  }, [dispatch]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await CustomerService.deleteCustomer(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getCustomers();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Customer",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const handleAdd = () => {
    setCustomer({
      name: "",
      groupid: null,
      email: "",
      clickhouse_backup_after: CLICK_HOUSE_BACKUP_AFTER_DEFAULT,
      minio_clear_after: MINIO_CLEAR_AFTER_DEFAULT,
    });
    setType(ActionType.Create);
    setOpenDialog(true);
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listCustomerManagement} isLoading={isLoading} addAction={handleAdd} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <CustomerDialog
        customerGroupList={customerGroupList}
        title={title}
        customer={customer}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getCustomers();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
        fetchCustomerGroup={() => fetchCustomerGroup()}
      />
    </>
  );
}
