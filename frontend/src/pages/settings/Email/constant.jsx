import * as React from "react";

export const EMAIL_SERVER_COLUMNS = [
  {
    field: "hostname",
    headerName: "Host Name",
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
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "port",
    headerName: "Port",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "username",
    headerName: "Username",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "tls",
    headerName: "TLS",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      let str = "Yes";
      if (row.original.tls !== 1) {
        str = "No";
      }
      return (
        <div>
          <span>{str}</span>
        </div>
      );
    },
  },
];

export const EMAIL_EMPTY = {
  id: 0,
  hostname: "",
  description: "",
  port: null,
  username: "",
  tls: 0,
  password: "",
};
