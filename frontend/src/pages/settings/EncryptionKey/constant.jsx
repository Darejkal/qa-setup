export const ENCRYPTION_KEY_COLUMNS = [
  {
    field: "id",
    headerName: "ID",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "public_key",
    headerName: "Public Key",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const DEFAULT_ENCRYPTION_KEY = {
  name: "",
  public_key: "",
  private_key: "",
};
