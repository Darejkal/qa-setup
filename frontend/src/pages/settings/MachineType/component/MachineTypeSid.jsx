import * as React from "react";
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import ActionColumn from "components/actionColumn/actionColumn";
import ParsedSidServices from "services/parsedSidServices";
import AuditService from "services/auditServices";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { USER_ROLE } from "configs";
import { Message } from "components/Dialog/utils";
import SidDialog from "./SidDialog";
import { COLUMN_SID_MACHINE_TYPE } from "../constant";

export default function Sid() {
  const location = useLocation();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const searchParams = new URLSearchParams(location.search);
  const machineID = searchParams.get("id");
  const columns = [
    ...COLUMN_SID_MACHINE_TYPE,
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
                setMachineTypeSid(row.original);
                setType(ActionType.Details);
                setIsOpenDialog(true);
              }}
            />
            {canWrite() && (
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setMachineTypeSid(row.original);
                  setType(ActionType.Edit);
                  setIsOpenDialog(true);
                }}
              />
            )}
            {canWrite() && (
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.event_id)}
                confirmText="Do you want to delete this SID?"
                useAutoDialog
              />
            )}
          </div>
        );
      },
    },
  ];
  const dispatch = useDispatch();
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const [type, setType] = React.useState("");
  const [machineTypeSid, setMachineTypeSid] = React.useState({
    sid: 0,
    event_id: "",
    event_category: "",
    machine_type_id: Number(machineID),
  });

  const handleAdd = () => {
    setIsOpenDialog(true);
    setType(ActionType.Create);
    setMachineTypeSid({
      sid: 0,
      event_id: "",
      event_category: "",
      machine_type_id: Number(machineID),
    });
  };

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await ParsedSidServices.deleteSid(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchAllNetwork();
        dispatch(Message.Success.Delete("SID"));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Log source type - SID",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  const [ListMachineById, setListMachineById] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const fetchAllNetwork = async () => {
    setIsLoading(true);
    const id = Number(machineID);
    try {
      const res = await ParsedSidServices.getSidByMachineId(id);
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListMachineById(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  React.useEffect(() => {
    fetchAllNetwork();
    fetchAllSid();
  }, []);

  const [listSid, setListSid] = React.useState([]);
  const fetchAllSid = async () => {
    try {
      const res = await ParsedSidServices.parsedSidList();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListSid(
          data.map((item) => ({
            ...item,
            label: item.name,
            id: item.sid,
          }))
        );
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  return (
    <>
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={ListMachineById} isLoading={isLoading} addAction={canWrite() ? () => handleAdd() : undefined} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <SidDialog
        title="SID"
        listSid={listSid}
        machineTypeSid={machineTypeSid}
        type={type}
        openDialog={isOpenDialog}
        onOk={() => {
          setIsOpenDialog(false);
          fetchAllNetwork();
        }}
        onCancel={() => setIsOpenDialog(false)}
      />
    </>
  );
}
