
export const ROLES_COLUMNS = [
  {
    field: "role_name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "permissions",
    headerName: "Permissions",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },

];

export const ROLE_DEFAULT = {
  name: '',
  description: '',
  permissionIds: [],
}