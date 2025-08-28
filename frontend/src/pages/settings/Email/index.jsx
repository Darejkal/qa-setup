import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { roleSelector } from 'stores/selectors/auth.selector';
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import emailServices from 'services/emailServices';
import AuditService from 'services/auditServices';
import { getData } from 'helpers/responseServices';
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from 'components/Dialog/constant';
import { USER_ROLE } from 'configs';
import { Message } from 'components/Dialog/utils';
import { MENU } from 'configs/menuNavbar';
import DialogEditEmail from './DialogEditEmail';
import { EMAIL_SERVER_COLUMNS, EMAIL_EMPTY } from './constant';

export default function ManagementEmail() {
  const title = MENU.Management.Email;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);

  const [refresh, setRefresh] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [type, setType] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [listEmailManagement, setListEmailManagement] = React.useState([]);
  const [columns, setColumns] = React.useState([]);
  React.useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      try {
        const response = await emailServices.email.fetchAll();
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListEmailManagement(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally { setIsLoading(false); }
    }
    fetchListServer();

    const updateColumns = [...EMAIL_SERVER_COLUMNS];

    updateColumns.push({
      field: 'action',
      headerName: 'Action',
      width: 120,
      headerAlign: 'left',
      align: 'left',
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
          canWrite() && <div style={{ display: "flex", gap: "8px", justifyContent: "center", }} >
            <ActionColumn type={ActionType.Edit} action={() => handleEdit(row.original)} />
            <ActionColumn
              type={ActionType.Delete}
              action={() => handleConfirmDelete(row.original.id, row.original.username)}
              useAutoDialog
              confirmText={`Do you want to delete this ${title}?`}
            />
          </div>
        );
      },
    });
    setColumns(updateColumns);
  }, [canWrite, refresh]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await emailServices.email.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        dispatch(Message.Success.Delete(title));
        setRefresh(!refresh);
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: 'Email',
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  const [dataEdit, setDataEdit] = React.useState(EMAIL_EMPTY);
  const handleEdit = (params) => {
    setType(ActionType.Edit);
    setDataEdit(params);
    setOpenDialog(true);
  };


  const handleAdd = () => {
    setType(ActionType.Create);
    setDataEdit(EMAIL_EMPTY);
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
                <BasicTable
                  columns={columns}
                  data={listEmailManagement}
                  isLoading={isLoading}
                  addAction={canWrite() ? () => handleAdd() : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogEditEmail
        type={type}
        title={title}
        dataEmail={dataEdit}
        openDialog={openDialog}
        handleCloseDialog={() => setOpenDialog(false)}
        handleRefresh={() => setRefresh(!refresh)}
      />
    </>
  );
}
