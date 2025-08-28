export const COLUMNS = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "email",
    headerName: "Email",
    headerAlign: "left",
    align: "left",
    minWidth: 350,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "role",
    headerName: "Role",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const USER_EMPTY = {
  id: undefined,
  name: "",
  roleId: 5,
  password: "",
  email: "",
};
