import * as React from 'react';
import { Row, Col, Card, Tab, Nav } from 'react-bootstrap';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';

import DialogKB from './KBDialog';
import { BasicTable } from 'components/dataTable/basicTable';
import { KB_COLUMNS } from '../constants';
import ActionColumn from 'components/actionColumn/actionColumn';
import { ActionType } from 'components/Dialog/constant';
import { PATH_NAME } from 'configs';
import tasksServices from 'services/tasksServices';
import { Message } from 'components/Dialog/utils';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';
export default function Kb() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const dispatch = useDispatch();
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const [type, setType] = React.useState('');
  const [kbId, setKBId] = React.useState('');
  const [kbList, setKBList] = React.useState([]);

  const { id } = useParams();
  if (!checkHasPermission(PERMISSIONS.READ_KB)) {
    navigate(PATH_NAME.ERROR_403);
  }
  const handleClickName = (rowData) => {
    navigate(`/file-upload/${rowData.id}`);
  };
  const columns = React.useMemo(() => {
    const nameColumn = KB_COLUMNS.find((c) => c.field === "name");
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
          onClick={() => { checkHasPermission(PERMISSIONS.READ_KB)? handleClickName(row.original) : {}}}
        >
          {row.original.name}
        </div>
      );
    };
    const userFilesColumn = KB_COLUMNS.find((c) => c.field === "userFiles");
    userFilesColumn.Cell = ({ row, data }) => {
      return (
        <div
          style={{ textDecoration: "none", fontWeight: 'bold', cursor: 'pointer' }}
          onMouseEnter={(e) => {
            e.target.style.textDecoration = "underline";
          }}
          onMouseLeave={(e) => {
            e.target.style.textDecoration = "none";
          }}
          onClick={() => { checkHasPermission(PERMISSIONS.READ_KB)? handleClickName(row.original) : {}}}
          title={row.original.userFiles? row.original.userFiles.length : 0}
        >
          {row.original.userFiles? row.original.userFiles.length : 0}
        </div>
      );
    };
    if (checkHasPermission(PERMISSIONS.WRITE_KB)) {
      return [
        ...KB_COLUMNS,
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
                    setKBId(row.original.id);
                    setType(ActionType.Edit);
                    setIsOpenDialog(true);
                  }}
                />
                <ActionColumn
                  type={ActionType.Delete}
                  action={() => { handleConfirmDelete(row.original.id) }}
                  useAutoDialog
                  confirmText={`Do you want to delete this Task?`}
                />
              </div>
            );
          },
        },
      ];
    } else {
      return KB_COLUMNS;
    }

  }, []);
  const handleConfirmDelete = async (kbId) => {
    setIsLoading(true);
    try {
      const res = await tasksServices.KB.deleteKB(kbId);
      if (res.status === 200) {
        fetchAllKBById(id);
        dispatch(Message.Success.Delete("Knowledge Base"));
      } else {
        dispatch(Message.Error.Delete(res?.data?.message));
      }

    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };
  const handleAdd = () => {
    setKBId('');
    setIsOpenDialog(true);
    setType(ActionType.Create);
  };
  const fetchAllKBById = async (id) => {
    setIsLoading(true);
    try {
      const res = await tasksServices.KB.fetchAll(id);
      if (res.status === 200) {
        setKBList(res.data.data);
      }
    } catch (error) {
      console.error("Error getting KB:", error);
    } finally {
      setIsLoading(false);

    }
  }
  React.useEffect(() => {
    fetchAllKBById(id);
  }, [id]);
  const action = [
    { action: handleAdd, buttonTitle: 'Add' }
  ];
  return (
    <React.Fragment>
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={kbList} isLoading={isLoading} actions={checkHasPermission(PERMISSIONS.WRITE_KB) ? action : []} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogKB
        title="Knowledge Base"
        type={type}
        kbId={kbId}
        openDialog={isOpenDialog}
        onCancel={() => setIsOpenDialog(false)}
        onOk={() => {
          setIsOpenDialog(false);
          fetchAllKBById(id);
        }}
      />
    </React.Fragment>
  )
}
