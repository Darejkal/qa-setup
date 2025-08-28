import * as React from "react";
import { htmlDecode } from "helpers/string";
import { Form } from "react-bootstrap";
import { getUser } from "services/localStorage";
const user = getUser();
export const TABLE_COLUMN = [
  {
    field: "lastName",
    headerName: "Last Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.lastName)}>
          {htmlDecode(row.original.lastName)}
        </div>
      );
    },
  },
  {
    field: "firstName",
    headerName: "First Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.firstName)}>
          {htmlDecode(row.original.firstName)}
        </div>
      );
    },
  },
  {
    field: "userName",
    headerName: "User Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.userName)}>
          {htmlDecode(row.original.userName)}
        </div>
      );
    },
  },
  {
    field: "roles",
    headerName: "Roles",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const roles = row.original.roles.map((role) => role.role_name).join(", ");
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={roles}>
          {roles}
        </div>
      );
    },
  },
  // {
  //   field: "isSuperAdmin",
  //   headerName: "Admin",
  //   headerAlign: "left",
  //   align: "center",
  //   minWidth: 50,
  //   flex: 1,
  //   filterable: false,
  //   disableColumnMenu: true,
  //   sortable: true,
  //   Cell: ({ row }) => {
  //     return (
  //         <Form.Check
  //           type="switch"
  //           className="form-check-md form-switch"
  //           id="switch-md"
  //           checked={row.original.isSuperAdmin}
  //           onChange={(e) => {}}
  //         />

  //     );
  //   },
  // },
  {
    field: "isActivated",
    headerName: "Activated",
    headerAlign: "left",
    align: "center",
    minWidth: 50,
    // flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <Form.Check
          type="switch"
          className="form-check-md form-switch"
          id="switch-md"
          checked={row.original.isActivated}
        // onChange={(e) => openPopupChangeStatus(row.original.id)}
        />
      );
    },
  },
  {
    field: "emailAddress",
    headerName: "Email",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.emailAddress)}>
          {row.original.emailAddress ? `${htmlDecode(row.original.emailAddress)}` : "N/A"}
        </div>
      );
    },
  },
];

export const USER_DEFAULT = {
  emailAddresses: "",
  roleIds: [],
};