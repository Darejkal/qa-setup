import React, { useEffect, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { BasicTable } from "components/dataTable/basicTable";
import Pageheader from "components/pageheader/pageheader";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import CustomerServices from "services/customerServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import { MENU } from "configs/menuNavbar";
import NumberInput from "components/input/Number";
import InputEL from "components/input/Text";
import { ACCEPT_KEY_FOR_INPUT_NUMBER, CUSTOMER_COLUMN, MAX, MIN } from "./contants";

const ERROR_DEFAULT = {
  clickhouse_backup_after: "",
  minio_clear_after: "",
};

export default function RententionPeriod() {
  const title = MENU.Settings.LogRetentionPeriod;
  const [isLoading, setIsLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [customer, setCustomer] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [error, setError] = useState(ERROR_DEFAULT);
  const [lastChange, setLastChange] = useState("");
  const dispatch = useDispatch();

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
        Cell: (params) => {
          return (
            <ActionColumn
              type={ActionType.Edit}
              action={() => {
                setCustomer(params.row.original);
                setOpenDialog(true);
              }}
            />
          );
        },
      },
    ];
  }, []);

  const isEmpty = (value) => value === null || value === undefined || value === "";

  const isValidMaxMin = (value = 0) => Number(value) < MIN || Number(value) > MAX;

  const validDate = () => {
    const { clickhouse_backup_after: before, minio_clear_after: after } = customer;

    if (!isEmpty(before) && !isEmpty(after) && Number(before) >= Number(after)) {
      if (lastChange === "minio_clear_after")
        setError({
          ...ERROR_DEFAULT,
          minio_clear_after: "The value of MinIO clear after is have to be greater than the value of ClickHouse backup.",
        });
      else
        setError({
          ...ERROR_DEFAULT,
          clickhouse_backup_after: "The value of ClickHouse backup after have to be less than the value of MinIO clear.",
        });
      return false;
    }

    let errors = { ...ERROR_DEFAULT };
    let result = true;

    if (isEmpty(before)) {
      errors = {
        ...errors,
        clickhouse_backup_after: "ClickHouse backup after field is required",
      };
      result = false;
    }

    if (isEmpty(after)) {
      errors = {
        ...errors,
        minio_clear_after: " MinIO clear field is required",
      };
      result = false;
    }

    if (!isEmpty(before) && isValidMaxMin(before)) {
      errors = {
        ...errors,
        clickhouse_backup_after: `The value must between ${MIN} and ${MAX}.`,
      };
      result = false;
    }

    if (!isEmpty(after) && isValidMaxMin(after)) {
      errors = {
        ...errors,
        minio_clear_after: `The value must between ${MIN} and ${MAX}.`,
      };
      result = false;
    }

    setError(errors);

    return result;
  };

  const handleCloseDialog = () => {
    setError(ERROR_DEFAULT);
    setLastChange("");
    setOpenDialog(false);
  };

  const handleChangeDays = (name, value) => {
    setError(ERROR_DEFAULT);
    setLastChange(name);
    setCustomer({ ...customer, [name]: value });
  };

  const confirmAction = async () => {
    if (!validDate()) return;
    try {
      const res = await CustomerServices.editCustomer(customer.id, customer);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getCustomers();
        handleCloseDialog();
        AuditService.addAModificationAudit({
          objectId: customer.id,
          objectName: customer.name,
          objectType: "Log Retention Period",
        });
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const getCustomers = async () => {
    setIsLoading(true);
    try {
      const res = await CustomerServices.fetchAll({ page: 1, size: 100000 });
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setCustomers(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnKeyDown = (e) => !ACCEPT_KEY_FOR_INPUT_NUMBER.includes(e.key) && e.preventDefault();

  useEffect(() => {
    getCustomers();
  }, []);

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={customers} isLoading={isLoading} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <ActionDialog title={title} type={ActionType.Edit} open={openDialog} handleConfirm={confirmAction} handleCancel={handleCloseDialog}>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <InputEL disabled value={customer.name} label="Name" name="name" hasShowTooltip />
          <NumberInput
            label="ClickHouse Backup After"
            placeholder="Enter the number of day(s)..."
            value={customer.clickhouse_backup_after}
            onChange={(value) => handleChangeDays("clickhouse_backup_after", value)}
            helperText={error.clickhouse_backup_after}
            onKeyDown={handleOnKeyDown}
            min={1}
          />
          <NumberInput
            label="MinIO Clear After"
            placeholder="Enter the number of day(s)..."
            value={customer.minio_clear_after}
            onChange={(value) => handleChangeDays("minio_clear_after", value)}
            helperText={error.minio_clear_after}
            onKeyDown={handleOnKeyDown}
          />
        </div>
      </ActionDialog>
    </>
  );
}
