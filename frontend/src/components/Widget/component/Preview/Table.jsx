import React, { useMemo } from "react";
import { htmlDecode } from "helpers/string";
import { formatTimeFromStringIfPosible } from "helpers/timeConvert";
import { BasicTable } from "components/dataTable/basicTable";

const formatCellValue = (input) => {
  let title = htmlDecode(input);
  title = title.includes(",")
    ? title
        .split(",")
        .filter((x) => !!x)
        .map((x) => formatTimeFromStringIfPosible(String(x).trim()))
        .join(",")
    : formatTimeFromStringIfPosible(title);
  return title;
};

const TablePreview = ({ dataSet, isFormPreview = false }) => {
  const { gridData = [] } = dataSet ?? {};
  const gridColumns = useMemo(() => {
    const { columns = [] } = dataSet ?? {};
    if (!columns) return [];
    return columns.map((column) => ({
      field: column.field,
      headerName: column.headerName,
      headerAlign: "left",
      align: "left",
      filterable: false,
      disableColumnMenu: true,
      sortable: false,
      flex: 1,
      Cell: ({ row }) => {
        const title = formatCellValue(row.original[column.field]);
        return (
          <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={title}>
            {title}
          </div>
        );
      },
    }));
  }, [dataSet]);
  return <BasicTable isShowFilter filterOption={null} columns={gridColumns} data={gridData} pageSizeOptions={[5, 10, 15, 20, 25]} />;
};

export default TablePreview;
