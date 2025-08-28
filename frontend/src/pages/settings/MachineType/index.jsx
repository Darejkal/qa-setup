import React, { useCallback, useEffect, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { PATH_NAME, USER_ROLE } from "configs";
import ActionColumn from "components/actionColumn/actionColumn";
import { useNavigate } from "react-router-dom";
import MachineTypeService from "services/machineTypeServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import MachineTypeDialog from "./MachineTypeDialog";
import { MACHINE_TYPE_COLUMNS } from "./constant";

export default function MachineTypeManagement() {
  const title = MENU.Settings.MachineType;
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const [machineType, setMachineType] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();
  const gotoDetailPage = (row) => {
    navigate(`${PATH_NAME.MANAGEMENT_MACHINE_TYPE_DETAIL}?id=${row.id}`);
  };

  const columns = [
    ...MACHINE_TYPE_COLUMNS,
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
            {canWrite() && (
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setMachineType(row.original);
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

  const [listMachineTypeManagement, setListMachineTypeManagement] = useState([]);

  const addAction = useCallback(() => {
    setMachineType({
      name: "",
      description: "",
      cfg_attribute_list: [],
    });
    setType(ActionType.Create);
    setOpenDialog(true);
  }, []);

  const getMachineTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await MachineTypeService.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListMachineTypeManagement(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getMachineTypes();
  }, [getMachineTypes]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await MachineTypeService.deleteMachineType(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getMachineTypes();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Log source type",
        });
      } else dispatch(Message.Error.Delete('Cannot be deleted because it is in use.'));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listMachineTypeManagement}
                  isLoading={isLoading}
                  addAction={canWrite() ? () => addAction() : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <MachineTypeDialog
        title={title}
        machineType={machineType}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getMachineTypes();
          setOpenDialog(false);
          setMachineType({
            name: "",
            description: "",
            cfg_attribute_list: [],
          });
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
