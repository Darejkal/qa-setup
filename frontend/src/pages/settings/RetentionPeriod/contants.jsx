import * as React from "react";

export const ACCEPT_KEY_FOR_INPUT_NUMBER = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "Backspace", "Delete"];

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
  },
  {
    field: "clickhouse_backup_after",
    headerName: "ClickHouse Backup After",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "minio_clear_after",
    headerName: "MinIO Clear After",
    headerAlign: "left",
    align: "left",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const MIN = 1;
export const MAX = 999999999;
