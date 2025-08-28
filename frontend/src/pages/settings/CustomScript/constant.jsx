import * as React from "react";

export const MAX_FILE_SIZE_UPLOAD = 5 * 1024 * 1024;

export const CUSTOM_SCRIPT_COLUMNS = [
  {
    field: "id",
    headerName: "ID",
    headerAlign: "left",
    align: "left",
    width: 50,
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
    field: "description",
    headerName: "description",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "interpreter",
    headerName: "Interpreter",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "filename",
    headerName: "Script File",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "parameter",
    headerName: "Parameter",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const CUSTOM_SCRIPT_EMPTY = {
  id: 0,
  name: "",
  description: "",
  interpreter: "python",
  filename: "",
  myTextFile: null,
  parameter: [],
};

export const LogType = {
  RawLog: "raw_log",
  ParserObject: "parsed_object",
  Event: "event",
};
