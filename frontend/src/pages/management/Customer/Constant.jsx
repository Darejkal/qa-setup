import * as React from "react";
import { htmlDecode } from "helpers/string";

export const CUSTOMER_COLUMN = [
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
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.name)}>
          {htmlDecode(row.original.name)}
        </div>
      );
    },
  },
  {
    field: "email",
    headerName: "Email",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.email)}>
          {row.original.email ? `${htmlDecode(row.original.email)}` : "N/A"}
        </div>
      );
    },
  },
  {
    field: "group_name",
    headerName: "Group Name",
    headerAlign: "left",
    align: "left",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.group_name)}>
          {htmlDecode(row.original.group_name)}
        </div>
      );
    },
  },
];
