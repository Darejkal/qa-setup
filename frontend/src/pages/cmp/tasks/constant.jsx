import * as React from "react";
import { htmlDecode } from "helpers/string";
import { FORMAT_TIME } from "configs";
import { PRIORITY, TASK_STATUS, getLabel } from "configs/commonConfigs";
import { formatDate } from "helpers/timeConvert";
import { getUser } from "services/localStorage";
const myAccount = JSON.parse(getUser());
const getFormatDate = (val) => {
  if (!val) return "";
  if (val.includes(","))
    return val
      .split(",")
      .filter((x) => !!x)
      .map((x) => formatDate(x, FORMAT_TIME))
      .join(",");

  return formatDate(val, FORMAT_TIME);
};
export const TASKS_COLUMN = [
  {
    field: "taskName",
    headerName: "Task Name",
    headerAlign: "left",
    align: "left",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "priority",
    headerName: "Priority",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const priority = row.original.priority
      return (
        <div>{getLabel(priority, PRIORITY)}</div>
      );
    },
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "assignee",
    headerName: "Assignee",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const assigns = row.original.assigns;
      const fullNames = assigns.map(assign => htmlDecode(assign.fullName)).join(', ');
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={fullNames}>
          {fullNames}
        </div>
      );
    },
  },
  {
    field: "task_type",
    headerName: "Task Type",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "status ",
    headerName: "Task Status",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const status = row.original.status
      return (
        <div>{getLabel(status, TASK_STATUS)}</div>
      );
    },
  },
  {
    field: "assignedDate",
    headerName: "Assigned Date",
    headerAlign: "left",
    align: "left",
    width: 150,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const correctTime = getFormatDate(row.original.assignedDate);
      return <span>{correctTime}</span>;
    },
  },
  // {
  //   field: "case ",
  //   headerName: "Case",
  //   headerAlign: "left",
  //   align: "left",
  //   width: 100,
  //   filterable: false,
  //   disableColumnMenu: true,
  //   sortable: true,
  // },
  {
    field: "dueDate",
    headerName: "Due Date",
    headerAlign: "left",
    align: "left",
    width: 150,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const correctTime = getFormatDate(row.original.dueDate);
      return <span>{correctTime}</span>;
    },
  },
  // {
  //   field: "collection_of_reminder",
  //   headerName: "Collection Of Reminder",
  //   headerAlign: "left",
  //   align: "left",
  //   width: 100,
  //   filterable: false,
  //   disableColumnMenu: true,
  //   sortable: true,
  // },
];

export const TASK_DEFAULT_DATA = {
  taskName: '',
  task_type: '',
  status: null,
  priority: null,
  description: '',
  assignedDate: new Date(),
  dueDate: new Date(),
  caseId: null,
  assigns: [],
  reminders: [],
  createdby: myAccount?.id,
  // weight: 1,
}
