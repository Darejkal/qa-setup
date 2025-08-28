import { formatDate } from "helpers/timeConvert";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

export const formatCurrency = (amount) => {
  if (isNaN(amount)) return "";
  return amount.toLocaleString(undefined, {});
};
export const ACTIVES_COLUMNS = [
  {
    field: "activityType",
    headerName: "Type",
    headerAlign: "left",
    align: "left",
    width: 50,
    minWidth: 50,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "left", textTransform: 'capitalize' }}>
          <span>
            {row?.original?.activityType}
          </span>
        </div>
      );
    },
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    width: 700,
    maxWidth: 1000,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },

  {
    field: "case",
    headerName: "Case",
    headerAlign: "left",
    align: "left",
    width: 300,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const caseName = row?.original?.case?.caseName;
      return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "left", width: '100%', overflow: 'hidden' }}>
        <span 
          style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
          title={caseName}
        >
          {caseName}
        </span>
      </div>
      );
    },
  },
  {
    field: "quantity",
    headerName: "Duration - Quantity",
    headerAlign: "left",
    align: "left",
    width: 50,
    minWidth: 50,
    filterable: false,
    disableColumnMenu: true,
    sortable: false,
    Cell: ({ row }) => {
      const formatCurrency = (amount) => {
        if (isNaN(amount)) return "";
        return amount.toLocaleString(undefined, {
        });
      };
      return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "left" }}>
          <span>
            {row.original?.activityType === 'time' ? formatCurrency(row?.original?.duration) : formatCurrency(row?.original?.quantity)}

          </span>
        </div>
      );
    },
  },
  {
    field: "rate",
    headerName: "Rate",
    headerAlign: "left",
    align: "left",
    width: 50,
    minWidth: 50,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <span>
          {formatCurrency(Number(row?.original?.rate))}
        </span>
      )
    }
  },
  {
    field: "nonBillable",
    headerName: "Non-billable",
    headerAlign: "left",
    align: "left",
    width: 50,
    minWidth: 50,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        row?.original?.nonBillable ? (
          row?.original?.activityType === 'time' ?
            (<span>
              {formatCurrency(Number(row?.original?.duration) * Number(row?.original?.rate))}
            </span>)
            :
            (<span>
              {formatCurrency(Number(row?.original?.quantity) * Number(row?.original?.rate))}
            </span>)
        ) : ''
      )
    },
  },
  {
    field: "billable",
    headerName: "Billable",
    headerAlign: "left",
    align: "left",
    width: 100,
    minWidth: 150,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        !row?.original?.nonBillable ? (
          row?.original?.activityType === 'time' ?
            <span>
              {formatCurrency(Number(row?.original?.duration) * Number(row?.original?.rate))}
            </span>
            :
            <span>
              {formatCurrency(Number(row?.original?.quantity) * Number(row?.original?.rate))}
            </span>
        ) : ''
      )
    },
  },
  {
    field: "activityDate",
    headerName: "Date",
    headerAlign: "left",
    align: "left",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <span>{formatDate(row?.original?.activityDate, 'DD-MM-YYYY')}</span>
      )
    },
  },
  {
    field: "user",
    headerName: "User",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const userName = row?.original?.users?.userName;
      return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "left", width: '100%', overflow: 'hidden' }}>
        <span 
          style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}
          title={userName}
        >
          {userName}
        </span>
      </div>
      );
    },
  },
];

export const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'time', label: 'Time' },
  { value: 'expense', label: 'Expense' },
];

export const dateFilterOptions = [
  { label: 'Today', value: 'Today' },
  { label: 'This week', value: 'This week' },
  { label: 'This month', value: 'This month' },
  { label: 'This year', value: 'This year' },
  { label: 'All dates', value: 'All dates' },
]
