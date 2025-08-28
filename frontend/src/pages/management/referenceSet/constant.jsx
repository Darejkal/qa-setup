import { htmlDecode } from "../ParsingRule/helper";
export const retentionTimeUnits = [
  {
    value: 0,
    label: "Second(s)",
    convertToMilliseconds: 1000,
  },
  {
    value: 1,
    label: "Minute(s)",
    convertToMilliseconds: 60000,
  },
  {
    value: 2,
    label: "Hour(s)",
    convertToMilliseconds: 3600000,
  },
  {
    value: 3,
    label: "Day(s)",
    convertToMilliseconds: 86400000,
  },
];

const getRetentionTimeValue = (item) => {
  const value = item.interval;
  const unit = retentionTimeUnits.find((f) => f.value === item.interval_unit);
  const v = value * (unit?.convertToMilliseconds ?? 1);
  if (v > 2147483647) {
    return 2147483647;
  }
  return v;
};

const retentionTimeSort = (rowA, rowB, columnId) => {
  const a = getRetentionTimeValue(rowA.original);
  const b = getRetentionTimeValue(rowB.original);
  if (a > b) return 1;
  if (b > a) return -1;
  return 0;
};

export const REFERENCE_SET_COLUMNS = [
  {
    field: "id",
    headerName: "ID",
    headerAlign: "center",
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
    // Cell: (params) => {
    //   return (
    //     <div
    //       sx={{ overflow: "hidden", textOverflow: "ellipsis" }}
    //       title={htmlDecode(params.row.name)}
    //     >
    //       {htmlDecode(params.row.name)}
    //     </div>
    //   );
    // },
  },
  {
    field: "type",
    headerName: "Type",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "interval",
    headerName: "Retention Time",
    headerAlign: "center",
    align: "left",
    minWidth: "50px",
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    sortType: retentionTimeSort,
    accessor: (props) => {
      let retentionTime = "";
      if (props.interval && props.interval_unit) {
        retentionTime = `${props.interval ?? ""} ${props.interval_unit ?? ""}`;
      }

      return retentionTime;
    },
  },
];
export const DEFAULT_REFERENCE_SET = {
  name: "",
  value: [],
  type: "ipv4-addr",
  interval: 1,
  interval_unit: "DAY",
  readonly: 0,
};
export const UNIT_TIME = [
  {
    label: "SECONDS",
    value: "SECONDS",
  },
  {
    label: "MINUTES",
    value: "MINUTES",
  },
  {
    label: "HOURS",
    value: "HOURS",
  },
  {
    label: "DAYS",
    value: "DAYS",
  },
];
export const TYPE = [
  {
    id: 1,
    label: "ipv4-addr",
  },
  {
    id: 2,
    label: "url",
  },
  { id: 3, label: "sha256" },
  {
    id: 4,
    label: "string",
  },
  {
    id: 5,
    label: "number",
  },
];
export const REFERENCE_SET_VALUE_COLUMNS = [
  {
    field: "value",
    headerName: "Value",
    headerAlign: "center",
    align: "center",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "last_seen",
    headerName: "Last Seen",
    headerAlign: "center",
    align: "center",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    // renderCell: (params) => {
    //   let formatedLastSeen = "N/A";
    //   if (params.row.last_seen) {
    //     formatedLastSeen = formatDate(params.row.last_seen, FORMAT_TIME);
    //   }
    //   return (
    //     <Box sx={{ overflow: "hidden", textOverflow: "ellipsis" }} title={formatedLastSeen}>
    //       {formatedLastSeen}
    //     </Box>
    //   );
    // },
  },
];
