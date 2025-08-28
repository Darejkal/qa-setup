import * as React from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch } from 'react-redux';
import { Row, Col, Card } from 'react-bootstrap';
import Pageheader from 'components/pageheader/pageheader';
import { BasicTable } from 'components/dataTable/basicTable';
import DialogTask from './DialogTask';
import { TASK_COLUMNS } from './constants';
import ActionColumn from 'components/actionColumn/actionColumn';
import { ActionType } from 'components/Dialog/constant';
import { PATH_NAME } from 'configs';
import tasksServices from 'services/tasksServices';
import { getData } from 'helpers/responseServices';
import { Message } from 'components/Dialog/utils';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';

export default function Tasks() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!checkHasPermission(PERMISSIONS.READ_TASK)) {
    navigate(PATH_NAME.ERROR_403);
  }

  const [isLoading, setIsLoading] = React.useState(false);
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const [taskSelect, setTaskSelect] = React.useState({});
  const [tasksData, setTasksData] = React.useState([]);
  const columns = React.useMemo(() => {
    const nameColumn = TASK_COLUMNS.find((c) => c.field === "name");
    nameColumn.Cell = ({ row, data }) => {
      return (
        <div
          style={{ textDecoration: "none", fontWeight: 'bold', cursor: 'pointer' }}
          onMouseEnter={(e) => {
            e.target.style.textDecoration = "underline";
          }}
          onMouseLeave={(e) => {
            e.target.style.textDecoration = "none";
          }}
          onClick={() => { checkHasPermission(PERMISSIONS.READ_KB)? handleClickNameTask(row.original) : {}}}
        >
          {row.original.name}
        </div>
      );
    };
    if (checkHasPermission(PERMISSIONS.WRITE_TASK)) {
      return [
      ...TASK_COLUMNS,
      {
        field: "actions",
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
              setIsOpenDialog(true);
              setTaskSelect(row.original);
              console.log(row.original.id);
            }}
          />
          <ActionColumn
            type={ActionType.Delete}
            action={() => handleConfirmDelete(row.original.id)}
            useAutoDialog
            confirmText={`Do you want to delete this Task?`}
          />
          </div>
        );
        },
      },
      ];
    } else {
      return TASK_COLUMNS;
    }
  }, []);

  const handleAdd = () => {
    setTaskSelect({});
    setIsOpenDialog(true);
  };
  const handleClickNameTask = (rowData) => {
    navigate(`/task/detail/${rowData.id}`, { state: { name: rowData.name } });
  };
  const handleConfirmDelete = async (id) => {
    try {
      const res = await tasksServices.TASK.deleteTask(id);
      if (res.status === 200) {
        fetchAllTasks();
        dispatch(Message.Success.Delete("Task"));
      } else {
        dispatch(Message.Error.Delete(res?.data?.message));
      }

    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const fetchAllTasks = async () => {
    setIsLoading(true);
    try {
      const response = await tasksServices.TASK.fetchAll();
      const { data } = getData(response);
      if (response.status === 200) {
        setTasksData(data);
      }

    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
    setIsLoading(false);
  }
  React.useEffect(() => {
    fetchAllTasks();
  }, []);
  const action = [
    { action:  handleAdd, buttonTitle: 'Add' }
  ];
  return (
    <React.Fragment>
      <Pageheader title="Tasks" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={tasksData} isLoading={isLoading} actions={checkHasPermission(PERMISSIONS.WRITE_TASK) ? action : []}  />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogTask
        taskSelect={taskSelect}
        openDialog={isOpenDialog}
        onOk={() => {
          fetchAllTasks();
          setIsOpenDialog(false);
          setTaskSelect({})
        }}
        onCancel={() => setIsOpenDialog(false)}
      />
    </React.Fragment>
  )
}
