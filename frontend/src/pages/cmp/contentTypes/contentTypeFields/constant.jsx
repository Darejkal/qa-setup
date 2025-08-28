export const CONTENT_TYPE_FIELD_COLUMNS = [
  {
    field: "name",
    headerName: "Field Name",
    headerAlign: "left",
    align: "left",
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "type",
    headerName: "Field Type",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const find = FIELD_TYPE_OPTIONS.find((t) => t.id === row.original.type);
      return <div>{find.label}</div>;
    },
  },
];

export const FIELD_DEFAULT_VALUE = {
  name: "",
  type: "string",
};

export const FIELD_TYPE_OPTIONS = [
  {
    id: "string",
    label: "String",
  },
  {
    id: "number",
    label: "Number",
  },
  {
    id: "date",
    label: "Date",
  },
  {
    id: "datetime",
    label: "Date Time",
  },
];
