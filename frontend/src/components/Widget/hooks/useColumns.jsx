import React, { useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { htmlDecode } from "helpers/string";
import { USER_ROLE } from "configs";
import { ActionType } from "components/Dialog/constant";
import { getSelectedRefreshTermUnit, getWidgetRefreshTimeValue } from "../helpers/formHelpers";
import ActionColumn from "components/actionColumn/actionColumn";

const defaultAction = (row) => {};

const useColumns = (onEdit = defaultAction, onDelete = defaultAction) => {
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);

  const refreshTermSort = useMemo(
    () => (rowA, rowB, columnId) => {
      const a = getWidgetRefreshTimeValue(rowA.original);
      const b = getWidgetRefreshTimeValue(rowB.original);
      if (a > b) return 1;
      if (b > a) return -1;
      return 0;
    },
    []
  );

  const updateColumns = useMemo(
    () => [
      {
        field: "id",
        headerName: "ID",
        headerAlign: "left",
        align: "left",
        width: 80,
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
        Cell: ({ row }) => {
          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.name)}>
              {htmlDecode(row.original.name)}
            </div>
          );
        },
      },
      {
        field: "description",
        headerName: "Description",
        headerAlign: "left",
        align: "left",
        minWidth: 250,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row }) => {
          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.description)}>
              {row.original.description === undefined && row.original.description === null ? "N/A" : htmlDecode(row.original.description)}
            </div>
          );
        },
      },
      {
        field: "chart_type",
        headerName: "Chart Type",
        headerAlign: "left",
        align: "left",
        minWidth: 80,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        // sortType: "basic",
        Cell: ({ row }) => {
          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.chart_type)}>
              {htmlDecode(row.original.chart_type)}
            </div>
          );
        },
      },
      {
        field: "refreshTermValue",
        headerName: "Refresh Term",
        headerAlign: "left",
        align: "left",
        minWidth: 120,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        accessor: (props) => {
          const refreshTermValue = htmlDecode(props.refresh_term_value);
          const refreshTermUnit = htmlDecode(props.refresh_term_unit);
          const unit = getSelectedRefreshTermUnit(Number(refreshTermUnit));
          let displayValue = `${refreshTermValue}`;
          displayValue += unit ? ` ${unit?.label ?? ""}` : "";

          return displayValue;
        },
        sortType: refreshTermSort,
      },
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "center",
        align: "center",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div className="d-flex justify-content-around">
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  onEdit(row.original);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => onDelete(row.original)}
                useAutoDialog
                confirmText={`Do you want to delete this ${row.original.name}?`}
              />
            </div>
          );
        },
      },
    ],
    [canWrite, onEdit, onDelete]
  );
  return updateColumns;
};

export default useColumns;
