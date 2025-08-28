import * as React from "react";
import { Row, Col, Card, Form } from "react-bootstrap";
import { useDispatch } from "react-redux";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import ReferenceSetDialog from "./referenceSetDialog";
import ActionColumn from "components/actionColumn/actionColumn";
import referenceSetServices from "services/referenceSetServices";
import { MENU } from "configs/menuNavbar";
import { parserArray } from "helpers/parse";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { REFERENCE_SET_COLUMNS, DEFAULT_REFERENCE_SET } from "./constant";
export default function ReferenceSet() {
  const dispatch = useDispatch();
  const title = MENU.Management.ReferenceSetTI;
  const [refresh, setRefresh] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [listReferenceSet, setListReferenceSet] = React.useState([]);
  const [referenceSet, setReferenceSet] = React.useState({});
  const [columns, setColumns] = React.useState([]);
  const [id, setId] = React.useState(null);
  const [type, setType] = React.useState("");
  React.useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      const params = {
        page: 1,
        size: 10000,
      };
      try {
        const response = await referenceSetServices.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          const result = data.map((item) => ({
            ...item,
            type: item.type ?? "ipv4-addr",
            value: parserArray(item.value).map((item) => item.value),
          }));
          setListReferenceSet(result);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally {
        setIsLoading(false);
      }
    }
    fetchListServer();

    const updateColumns = [...REFERENCE_SET_COLUMNS];

    updateColumns.push({
      field: "action",
      headerName: "Action",
      width: 120,
      headerAlign: "center",
      align: "center",
      disableColumnMenu: true,
      sortable: false,
      Cell: (params) => {
        const { row } = params;
        const isReadOnly = row.readonly === 0;
        return (
          <div className="d-flex justify-content-between" style={{ gap: "5px" }}>
            <ActionColumn
              type={ActionType.Details}
              action={() => {
                setType(ActionType.Details);
                setOpenDialog(true);
                setId(row.original.id);
                setReferenceSet(row.original);
              }}
            />
            <ActionColumn
              type={ActionType.Edit}
              action={() => {
                setType(ActionType.Edit);
                setOpenDialog(true);
                setId(row.original.id);
                setReferenceSet(row.original);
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
    });
    setColumns(updateColumns);
  }, [refresh]);
  const handleConfirmDelete = async (id, name) => {
    try {
      const response = await referenceSetServices.deleteById(id);
      const { isSuccess, errorMessage } = getData(response);
      if (isSuccess) {
        setRefresh(!refresh);
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Reference Set (TI)",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  return (
    <React.Fragment>
      <Pageheader title="Reference Set (TI)" heading="Management" active="Reference Set (TI)" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listReferenceSet}
                  isLoading={isLoading}
                  addAction={() => {
                    setReferenceSet(DEFAULT_REFERENCE_SET);
                    setType(ActionType.Create);
                    setOpenDialog(true);
                    setId(null);
                  }}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <ReferenceSetDialog
          openDialog={openDialog}
          type={type}
          id={id}
          onCancel={() => setOpenDialog(false)}
          referenceSet={referenceSet}
          readOnly={referenceSet?.readonly}
          onOk={() => {
            setOpenDialog(false);
            setRefresh(!refresh);
          }}
        />
      </Row>
    </React.Fragment>
  );
}
