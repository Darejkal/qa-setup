import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import PageHeader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData, getData2Layer } from "helpers/responseServices";
import CustomerService from "services/customerServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import TaskDialog from "./Dialog";
import { TASKS_COLUMN } from "./constant";
import TaskService from "services/taskService";

export default function CustomerManagement() {
  const dispatch = useDispatch();
  const [type, setType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [taskList, setTaskList] = useState([]);
  const [taskData, setTaskData] = useState();
  const columns = useMemo(() => {
    return [
      ...TASKS_COLUMN,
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
                type={ActionType.Edit}
                action={() => {
                  setTaskData(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.taskId)}
                useAutoDialog
                confirmText={`Do you want to delete this Task?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);

  const fetchAllTask = async () => {
    try {
			setIsLoading(true);
			const res = await TaskService.fetchAll();
      const { isSuccess, data, errorMessage } = getData2Layer(res);
      if (isSuccess) {
        setTaskList(data)
			} else dispatch(Message.Error.Show(errorMessage));
		} catch (error) {
			dispatch(Message.Error.Show(error.message));
		} finally {
			setIsLoading(false);
		}
  };
  useEffect(() => {
    fetchAllTask();
  }, [])

  const handleConfirmDelete = async (id) => {
    try {
			const res = await TaskService.deleteById(id);
			const { isSuccess, errorMessage } = getData(res);
			if (isSuccess) {
				fetchAllTask();
				dispatch(Message.Success.Delete("Task"));
			} else dispatch(Message.Error.Delete(errorMessage));
		} catch (error) {
			dispatch(Message.Error.Show(error.message));
		}
  };
  const handleAdd = () => {
    setType(ActionType.Create);
    setOpenDialog(true);
  };
  const action = [
    {
      action: handleAdd,
      buttonTitle: 'Add'
    }
  ];
  return (
    <>
      <PageHeader title="Tasks Management" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={taskList} isLoading={isLoading} actions={action} addAction={handleAdd} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <TaskDialog
        title="Task"
        type={type}
        taskData={taskData}
        openDialog={openDialog}
        onOk={() => {
          fetchAllTask();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />

    </>
  );
}
