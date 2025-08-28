import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { htmlDecode } from "helpers/string";
import { USER_ROLE } from "configs";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import { getCorrectedFormData, getLogConnectorTypeValue } from "../helper";
import { formatTimeFromStringIfPosible } from "helpers/timeConvert";

const useColumns = (onEdit, onDelete, onDetail) => {
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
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
        minWidth: 120,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "customer",
        headerName: "Customer",
        headerAlign: "left",
        align: "left",
        minWidth: 120,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: (params) => {
          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(params.row.original.customer?.name)}>
              {htmlDecode(params.row.original.customer?.name)}
            </div>
          );
        },
      },
      {
        field: "interval_ms",
        headerName: "Interval (ms)",
        headerAlign: "left",
        align: "left",
        minWidth: 120,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "bookmark_on",
        headerName: "Bookmark On",
        headerAlign: "left",
        align: "left",
        minWidth: 80,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "log_connector_type_id",
        headerName: "Log Connector Type",
        headerAlign: "left",
        align: "left",
        minWidth: 80,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "next_update_at",
        headerName: "Next Update At",
        headerAlign: "left",
        align: "left",
        minWidth: 150,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: (params) => {
          const nextUpdateAt = htmlDecode(params.row.original.next_update_at);
          const tooltipText = formatTimeFromStringIfPosible(nextUpdateAt);

          return (
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={tooltipText}>
              {nextUpdateAt}
            </div>
          );
        },
      },
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: (params) => {
          return (
            canWrite() && (
              <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                <ActionColumn type={ActionType.Details} action={() => onDetail(getCorrectedFormData(params.row.original))} />
                <ActionColumn type={ActionType.Edit} action={() => onEdit(getCorrectedFormData(params.row.original))} />
                <ActionColumn type={ActionType.Delete} action={() => onDelete(params.row.original)} />
              </div>
            )
          );
        },
      },
    ],
    [canWrite, onDetail, onEdit, onDelete]
  );
  return updateColumns;
};

export default useColumns;
