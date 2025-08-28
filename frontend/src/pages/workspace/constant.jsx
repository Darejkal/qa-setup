import { htmlDecode } from "helpers/string";
import { FORMAT_TIME } from "configs";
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
export const BUGS_COLUMNS = [
  {
    field: "caseName",
    headerName: "Name",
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
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.assign.fullName)}>
          {htmlDecode(row.original.assign.fullName)}
        </div>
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
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.description)}>
          {htmlDecode(row.original.description)}
        </div>
      );
    },
  },
];

export const caseDefault = {
  caseName: "",
  summary: null,
  description: "",
  status: null,
  priority: null,
  assign: {},
  dev: [],
  qa: [],
  createdby: myAccount?.id,
};
export const layoutDefault = [
  { w: 4, h: 12, x: 0, y: 9, i: "1", moved: false, static: false, isBounded: true },
  { w: 8, h: 9, x: 0, y: 0, i: "2", moved: false, static: false, isBounded: true },
  { w: 4, h: 31, x: 8, y: 0, i: "3", moved: false, static: false, isBounded: true },
  { w: 4, h: 6, x: 4, y: 9, i: "4", moved: false, static: false, isBounded: true },
  { w: 4, h: 6, x: 4, y: 15, i: "6", moved: false, static: false, isBounded: true },
  { w: 8, h: 10, x: 0, y: 21, i: "7", moved: false, static: false, isBounded: true },
];

export const layoutDashboard = [
  { w: 8, h: 15, x: 0, y: 0, i: "2", moved: false, static: false, isBounded: true },
  { w: 4, h: 15, x: 8, y: 0, i: "3", moved: false, static: false, isBounded: true },
];

export const layoutContent = [
  { w: 4, h: 15, x: 0, y: 0, i: "1", moved: false, static: false, isBounded: true },
  { w: 8, h: 8, x: 4, y: 0, i: "4", moved: false, static: false, isBounded: true },
  { w: 8, h: 7, x: 4, y: 8, i: "6", moved: false, static: false, isBounded: true },
];

export const eventFilterOptions = [
  { value: 'all', label: 'All' },
  { value: 'This week', label: 'This week' }
];

export const key_layout = "layouts_dashboard";
export const key_content = "layouts_content";
