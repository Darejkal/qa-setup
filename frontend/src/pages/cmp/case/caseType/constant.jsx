import { Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { PATH_NAME } from "configs";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";


const fetchListStatus = async () => {
  const caseTypeById = await CaseTypeService.getCaseTypeById(id);

  return caseTypeById?.listStatus;
};
export const CASE_TYPE_COLUMN = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    width: 900,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        
        <div style={{ display: "flex", gap: "8px", justifyContent: "left" }}>
          <Link
            className="btn btn-link"
            style={{ textDecoration: "none" }}
            onMouseEnter={(e) => e.target.style.textDecoration = "underline"}
            onMouseLeave={(e) => e.target.style.textDecoration = "none"}
            to={`${PATH_NAME.CASE_TYPE_DETAIL}?id=${row.original.id}` }
          >
            {row.original.name}
          </Link>
        </div>
      );
    },
  },
];

export const FIELDS_TYPE_COLUMNS = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "type",
    headerName: "Data Type",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  }
];
export const WORKFLOW_STATUS = [
  {
    field: "name",
    headerName: "Status Name",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  // {
  //   field: "isStart",
  //   headerName: "Start",
  //   headerAlign: "left",
  //   align: "left",
  //   width: 400,
  //   filterable: false,
  //   disableColumnMenu: true,
  //   sortable: true,
  //   Cell: ({ row }) => {
  //     return (
  //       <div>
  //         {row.original.isStart ? (
  //           <Form.Check
  //             type="checkbox"
  //             checked={row.original.isStart}
  //             readOnly
  //           />
  //         ) : null}
  //       </div>
  //     );
  //   }
  // },
  // {
  //   field: "isEnd",
  //   headerName: "End",
  //   headerAlign: "left",
  //   align: "left",
  //   width: 400,
  //   filterable: false,
  //   disableColumnMenu: true,
  //   sortable: true,
  //   Cell: ({ row }) => {
  //     return (
  //       <div>
  //         {row.original.isEnd ? (
  //           <Form.Check
  //             type="checkbox"
  //             checked={row.original.isEnd}
  //             readOnly
  //           />
  //         ) : null}
  //       </div>
  //     );
  //   }
  // },
];
export const TRANSACTION_COLUMNS = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },

  {
    field: "sourceStatus",
    headerName: "From",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "destinationStatus",
    headerName: "To",
    headerAlign: "left",
    align: "left",
    width: 400,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
]
export const dataType = [
  { value: 1, label: 'String' },
  { value: 2, label: 'Number' },
  { value: 3, label: 'Date Time' },
  { value: 4, label: 'Date' },
]

