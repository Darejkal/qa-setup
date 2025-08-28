export const MACHINE_TYPE_COLUMNS = [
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
    field: "cfg_attribute_list",
    headerName: "Fields",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: (params) => {
      const { row } = params;
      const attributeList = row.original.cfg_attribute_list;
      if (Array.isArray(attributeList)) {
        return attributeList.join(", ");
      } else if (typeof attributeList === "string") {
        return attributeList.replace(/\[|\]|\\|"/g, "");
      } else {
        return "";
      }
    },
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const COLUMN_SID_MACHINE_TYPE = [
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
    field: "sid",
    headerName: "SID",
    headerAlign: "left",
    align: "left",
    minWidth: 200,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "event_id",
    headerName: "Event Id",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 2,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "event_category",
    headerName: "Event Category ",
    headerAlign: "left",
    align: "left",
    minWidth: 250,
    flex: 2,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];
