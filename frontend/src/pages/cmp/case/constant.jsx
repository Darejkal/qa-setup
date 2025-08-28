import { Link } from "react-router-dom";
import { htmlDecode } from "helpers/string";
import { FORMAT_TIME } from "configs";
import { foundItem, NEW_PRIORITY } from "configs/commonConfigs";
import { formatDate } from "helpers/timeConvert";
import { useNavigate } from "react-router-dom";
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
    Cell: ({ row }) => {
      // let alias = row.original.caseName.substring(0, 3).toUpperCase();
      let alias = myAccount?.company.substring(0, 3).toUpperCase();
      return (
        <div style={{ display: "flex", gap: "8px", justifyContent: "left" }}>
          <Link
            to={`/workspace/${alias}-${row.original.caseId}`}
            className="btn btn-link"
            style={{ textDecoration: "none" }}
            onMouseEnter={(e) => e.target.style.textDecoration = "underline"}
            onMouseLeave={(e) => e.target.style.textDecoration = "none"}
          >
            {row.original.caseName}
          </Link>
        </div>
      );
    },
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
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original?.assign?.fullName)}>
          {htmlDecode(row.original?.assign?.fullName)}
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
  // {
  //     field: "priority",
  //     headerName: "Priority",
  //     headerAlign: "left",
  //     align: "left",
  //     width: 100,
  //     filterable: false,
  //     disableColumnMenu: true,
  //     sortable: true,
  //     Cell: ({ row }) => {
  //         const priority = row.original.priority
  //         return (
  //             <div>{getLabel(priority, PRIORITY)}</div>
  //         );
  //     },
  // },
  {
    field: "caseType.name",
    headerName: "Case Type",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const CASE_DEFAULT = {
  caseName: "",
  description: "",
  priority: 3,
  assign: null,
  createdby: myAccount?.id,
  caseTypeId: null,
  parentCaseId: null,
  dueDate: null,
  client: null,
};

export const formatCaseData = (caseData) => {
  const formattedCaseData = {
    caseId: caseData?.caseId,
    caseName: caseData?.caseName,
    description: caseData?.description,
    priority: caseData?.priority,
    createdby: caseData?.createdby,
    modifiedby: caseData?.modifiedby,
    caseTypeId: caseData?.caseTypeId ? caseData?.caseTypeId : caseData?.caseType?.id,
    parentCaseId: caseData?.parentCaseId,
    dueDate: caseData?.dueDate,
    client: caseData.clientName ? caseData.clientName : caseData.client,
  };
  formattedCaseData.assign = caseData?.assign?.userId ? { userId: caseData?.assign?.userId } : null;
  return formattedCaseData;
}

