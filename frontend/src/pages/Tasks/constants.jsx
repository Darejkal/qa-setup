import { htmlDecode } from "helpers/string";

export const ACTION_LIST = [
  { value: 'GEN_SQL', label: 'Generate SQL' },
  { value: 'GEN_DBT', label: 'Generate DBT' },
];
const getActionLabels = (actionString) => {
  try {
    let actionValues;
    try {
      actionValues = JSON.parse(actionString);
    } catch (jsonError) {
      try {
        actionValues = actionString.replace(/[\[\]']/g, '').split(','); 
      } catch (stringError) {
        console.error("Invalid action string format:", stringError);
        return "Invalid Action String";
      }
    }

    const actionLabels = actionValues.map(actionValue => {
      const trimmedValue = actionValue.trim(); 
      const actionItem = ACTION_LIST.find(item => item.value === trimmedValue);
      return actionItem ? actionItem.label : 'Unknown Action';
    });

    return actionLabels.join(', ');
  } catch (error) {
    console.error("Error getting action labels:", error);
    return "Error processing actions";
  }
};

export const TASK_COLUMNS = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "action",
    headerName: "Activity",
    headerAlign: "left",
    align: "left",
    minWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(getActionLabels(row.original.action))}>
          {getActionLabels(row.original.action)}
        </div>
      );
    },
  },
];

export const TASK_DEFAULT = {
  name: '',
  description: '',
  action: [],
};
export const KB_DEFAULT = {
  name: '',
  description: '',
};
export const KB_COLUMNS = [
  {
    field: "name",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "description",
    headerName: "Description",
    headerAlign: "left",
    align: "left",
    minWidth: 150,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "userFiles",
    headerName: "Files",
    headerAlign: "center",
    align: "center",
    width: 100,
    // maxWidth: 100,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  }
];