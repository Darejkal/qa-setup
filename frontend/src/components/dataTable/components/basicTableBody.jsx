import * as React from "react";

export const BasicTableBody = ({ tableInstance, onRowClick, showLastRow }) => {
  const { getTableBodyProps, prepareRow, page } = tableInstance;

  const generateStyle = (cell) => {
    const sty = {};
    if (cell.column.align) {
      sty.textAlign = cell.column.align;
      sty.maxWidth = "100px";
    }
    return sty;
  };

  const renderCell = (cell, idx) => {
    const { key, ...cellProps } = cell.getCellProps();
    const checkLength = (value) => {
      return typeof value === "number";
    };
    return (
      <td
        key={key}
        style={generateStyle(cell)}
        className="text-truncate"
        {...cellProps}
        onClick={() => onRowClick && onRowClick(cell.row.original)}
        title={checkLength(cell.value) ? "" : cell.value}
      >
        {cell.render("Cell")}
      </td>
    );
  };

  return (
    <tbody {...getTableBodyProps()}>
      {page.map((row) => {
        prepareRow(row);
        return (
          <tr
            {...row.getRowProps({
              onClick: () => onRowClick && onRowClick(row.original),
            })}
            key={row.original.id ?? Math.random()}
          >
            {row.cells.map((cell, idx) => {
              return renderCell(cell, idx);
            })}
          </tr>
        );
      })}
      {showLastRow && (
        <tr className="table-footer" style={{ fontWeight: 'bolder' }}>
          {tableInstance.columns.map((column) => {
            const footerValue = showLastRow[column.id];
            return (
              <td key={column.id} style={generateStyle({ column })}>
                <strong>
                  {footerValue !== undefined ? footerValue : ""}
                </strong>
              </td>
            );
          })}
        </tr>
      )}
    </tbody>
  );
};

export default BasicTableBody;
