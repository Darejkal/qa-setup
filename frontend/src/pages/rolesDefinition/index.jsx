import * as React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { BasicTable } from 'components/dataTable/basicTable';
import DialogRole from './Dialog';
import ActionColumn from 'components/actionColumn/actionColumn';
import { ActionType } from 'components/Dialog/constant';
import { ROLES_COLUMNS } from './constants';
import { Message } from 'components/Dialog/utils';
import roleServices from 'services/rolesService';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';
export default function RolesDefinition({ roleList, onUpdated, isLoading }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  if (!checkHasPermission(PERMISSIONS.READ_ROLES)) {
      navigate(PATH_NAME.ERROR_403);
    }
  const [isLoadingLocal, setIsLoadingLocal] = React.useState(false);
  const [roleSendToEdit, setRoleSendToEdit] = React.useState({});
  const [type, setType] = React.useState('');
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const columns = React.useMemo(() => {
    if (checkHasPermission(PERMISSIONS.WRITE_ROLES)) {
      return [
        ...ROLES_COLUMNS,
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
                    setRoleSendToEdit(row.original);
                    setType(ActionType.Edit);
                    setIsOpenDialog(true);
                  }}
                />
                <ActionColumn
                  type={ActionType.Delete}
                  action={() => { handleConfirmDelete(row.original.role_id
                  ) }}
                  useAutoDialog
                  confirmText={`Do you want to delete this Task?`}
                />
              </div>
            );
          },
        },
      ];
    } else {
      return ROLES_COLUMNS;
    }
    
  }, []);
  const handleConfirmDelete = async (id) => {
    setIsLoadingLocal(true);
    try {
      const res = await roleServices.ROLE.deleteRole(id);
      if (res.status === 200) {
        onUpdated();
        dispatch(Message.Success.Delete("Role"));
      } else {
        dispatch(Message.Error.Delete(res?.data?.message));
      }
  
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoadingLocal(false);
    }
  };
  
  const handleAdd = () => {
    setType(ActionType.Create);
    setIsOpenDialog(true);
  };
  const action = [
    { action: handleAdd, buttonTitle: 'Add' }
  ];
  React.useEffect(() => {
    setIsLoadingLocal(isLoading);
  }, [isLoading]);
  return (
    <div className="table-responsive">
      <BasicTable columns={columns} data={roleList} isLoading={isLoadingLocal} actions={checkHasPermission(PERMISSIONS.WRITE_ROLES) ?action:[]} />
      <DialogRole
        title="Role"
        roleSendToEdit={roleSendToEdit}
        openDialog={isOpenDialog}
        onCancel={() => setIsOpenDialog(false)}
        onOk={() => {
          setIsOpenDialog(false);
          onUpdated();
        }}
        type={type}
      />
    </div>
  );
}
