import React, { useEffect, useState, useCallback } from "react";
import { htmlDecode } from "helpers/string";
import { needToDisplayIdField } from "components/Widget/helpers/formHelpers";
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

export default function QueryResult({ isLoading, resultData, className }) {
  const [columns, setColumns] = useState([]);
  const [dataGrid, setDataGrid] = useState([]);

  const getHeaderName = useCallback((name) => {
    return `${name === "rowId" ? "id" : name}`;
  }, []);

  const checkPropertyName = useCallback((name, isDisplayIdField) => {
    if (name === "id") return true;
    if (name === "rowid" && !isDisplayIdField) return true;
    return false;
  }, []);

  useEffect(() => {
    const _columns = [];
    let _dataList = [];
    const { fields, data } = resultData ?? {};
    if (!fields || fields.length === 0 || !data || data.length === 0) return;

    const isDisplayIdField = needToDisplayIdField(fields, data);
    _dataList = data.map((row, rowIndex) => {
      if (fields.length !== row.length) return null;
      let rowItem = { id: rowIndex };
      row.forEach((f, index) => {
        const propertyName = `${fields[index]}`.toLowerCase().replace(/ /g, "");
        if (checkPropertyName(propertyName, isDisplayIdField)) return;
        if (rowIndex === 0) {
          _columns.push({
            field: propertyName,
            headerName: getHeaderName(fields[index]),
            headerAlign: "left",
            align: "left",
            filterable: false,
            disableColumnMenu: true,
            sortable: true,
            minWidth: 100,
            flex: 1,
            Cell: ({ row }) => {
              const title = formatCellValue(row.original[propertyName]);
              return (
                <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={title}>
                  {title}
                </div>
              );
            },
          });
        }
        rowItem = { ...rowItem, [propertyName]: f };
      });
      return rowItem;
    });

    setColumns(_columns);
    setDataGrid(_dataList.filter((f) => !!f));
  }, [resultData]);

  return (
    <div className="vstack">
      <label className="form-label">Query Result</label>
      <BasicTable filterOption={null} isShowFilter={true} columns={columns} data={dataGrid} isLoading={isLoading} pageSizeOptions={[10, 20, 50]} />
    </div>
  );
}
