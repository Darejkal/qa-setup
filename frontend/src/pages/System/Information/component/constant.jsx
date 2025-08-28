import * as React from "react";
// import { {row} } from '@mui/x-data-grid';
import { htmlDecode } from "helpers/string";

export const SYS_COLUMNS = [
  {
    field: "device_name",
    headerName: "Device Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return <>{htmlDecode(row.original.device_name)}</>;
    },
  },
  {
    field: "service_type",
    headerName: "Service Type",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "mac_address",
    headerName: "MAC Address",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "ip_address",
    headerName: "IP Address",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "os_name",
    headerName: "OS Name",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "os_version",
    headerName: "OS Version",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "cpu",
    headerName: "CPU",
    headerAlign: "left",
    align: "left",
    minWidth: 70,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "mem",
    headerName: "MEM",
    headerAlign: "left",
    align: "left",
    minWidth: 70,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "disk",
    headerName: "Disk",
    headerAlign: "left",
    align: "left",
    minWidth: 70,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const SERVICE_TYPE = ["Log Collector", "Log Parser", "Detection Engine", "Kafka", "MariaDB", "ClickHouse"];

export const SYSTEM_INFO_DEFAULT = {
  id: 0,
  ip_address: "",
  service_type: "",
};

export const TIME_CHECK_CONNECT = 5000;
export const ERRORS_DEFAULT = { ip_address: "" };
