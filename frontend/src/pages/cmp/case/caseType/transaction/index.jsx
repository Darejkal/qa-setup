import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Row, Col } from "react-bootstrap";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { TRANSACTION_COLUMNS } from "../constant";
import { BasicTable } from "components/dataTable/basicTable";
import DialogTransaction from './Dialog'
import DialogPreview from './DialogPreview'
import WorkflowDirectionService from "services/caseTypeServiceFolder/workflowDirectionServices";

export default function Transaction({ workflowStatus, onCreateNew }) {
  const [workflowDirectionData, setWorkflowDirectionData] = useState([])
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const dispatch = useDispatch();
  const [listStatus, setListStatus] = useState([]);
  const [transactionData, setTransactionData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [isOpenPreviewDialog, setIsOpenPreviewDialog] = useState(false);
  const [type, setType] = useState('');
  const [openPreviewDialog, setOpenPreviewPopup] = useState(false);
  const handleAdd = () => {
    setType(ActionType.Create);
    setOpenDialog(true);
  };
  const getStatusName = (id) => {
    const status = listStatus.find((status) => status.id === id);
    return status?.name;
  };
  const columns = useMemo(() => {
    const sourceStatusColumn = TRANSACTION_COLUMNS.find((c) => c.field === "sourceStatus");
    const destinationColumn = TRANSACTION_COLUMNS.find((c) => c.field === "destinationStatus");
    sourceStatusColumn.Cell = ({ row }) => {
      const statusName = getStatusName(row.original.sourceStatus.id);
      const isStart = listStatus.find((status) => status.id === row.original.sourceStatus.id);
      return (
        <>
          <span style={{ color: isStart?.isStart ? 'green' : 'inherit', fontWeight: 'bold' }}>
            {statusName ? statusName : row.original.sourceStatus.id}
          </span>
        </>
      );
    };
    destinationColumn.Cell = ({ row }) => {
      const destinationName = getStatusName(row.original.destinationStatus.id)
      const isEnd = listStatus.find((status) => status.id === row.original.destinationStatus.id);
      return (
        
        <>
          <span style={{ color: isEnd?.isEnd ? '#FCA130' : 'inherit', fontWeight: 'bold' }}>
            {destinationName ? destinationName : row.original.destinationStatus?.id}
          </span>
        </>
      );
    };
    return [
      ...TRANSACTION_COLUMNS,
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
                action={() => {
                  setTransactionData(row.original)
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id)}
                useAutoDialog
                confirmText={`Do you want to delete this transaction?`}
              />
            </div>
          );
        },
      },
    ];
  }, [listStatus]);
  const handleConfirmDelete = async (id) => {
    setIsLoading(true);
    try {
      const res = await WorkflowDirectionService.delete(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getAllDirection();
        dispatch(Message.Success.Delete("transaction"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    getAllDirection();
  }, []);
  const handlePreview = () => {
    setOpenPreviewPopup(true);
  };
  const action = [
    { action: handleAdd, buttonTitle: 'Add' },
    { action: () => { setIsOpenPreviewDialog(true) }, buttonTitle: 'Preview' }
  ];
  const getAllDirection = async () => {
    setIsLoading(true);
    try {
      const params = {
        caseTypeId: Number(id)
      }
      const res = await WorkflowDirectionService.getAll(params);
      const { isSuccess, errorMessage, data } = getData(res);
      if (isSuccess) {
        setWorkflowDirectionData(data);
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    if (workflowStatus) {
      setListStatus(workflowStatus);
    }
  }, [workflowStatus])

  return (
    <>
      <Row>
        <Col xl={12}>
          <div className="table-responsive">
            <BasicTable showFooter={false} columns={columns} data={workflowDirectionData} isLoading={isLoading} actions={action} />
          </div>
        </Col>
      </Row>
      <DialogTransaction
        type={type}
        title="Routing"
        workflowStatus={listStatus}
        workflow={workflowDirectionData}
        transactionData={transactionData}
        openDialog={openDialog}
        onCancel={() => setOpenDialog(false)}
        onOk={() => {
          getAllDirection();
          setOpenDialog(false);
          onCreateNew();
        }}
      />
      { isOpenPreviewDialog && (
        <DialogPreview
          type={type}
          title="Transaction"
          status={listStatus}
          workflow={workflowDirectionData}
          openDialog={isOpenPreviewDialog}
          onCancel={() => setIsOpenPreviewDialog(false)}
        />
      )}
    </>
  );
}
