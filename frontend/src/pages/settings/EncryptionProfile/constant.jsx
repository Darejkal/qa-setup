import * as React from "react";

export const ENCRYPTION_PROFILE_COLUMNS = [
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
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "parsed_object_fields",
    headerName: "Object Fields",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "active",
    headerName: "Active",
    headerAlign: "left",
    align: "left",
    minWidth: 50,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={getShowActive(row.original.active)}>
          {getShowActive(row.original.active)}
        </div>
      );
    },
  },
  {
    field: "encryption_key_name",
    headerName: "Encryption Name",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const DEFAULT_ENCRYPTION_KEY = {
  name: "",
  active: 0,
};

export const getShowActive = (data) => (data ? "True" : "False");
