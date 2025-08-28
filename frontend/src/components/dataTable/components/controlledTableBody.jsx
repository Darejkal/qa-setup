import { Tooltip, OverlayTrigger } from "react-bootstrap";

export const ControlledTableBody = ({ tableInstance, onRowClick }) => {
  const { getTableBodyProps, prepareRow, page = [] } = tableInstance;

  const generateStyle = (cell) => {
    // const sty = { textAlign: "left" };
    // if (cell.column.align) {
    //   sty.textAlign = cell.column.align;
    // }
    return { textAlign: "left" };
  };

  const renderCell = (cell, idx) => {
    const text = cell.value || "";
    if (typeof text === "string" && text.length >= 50) {
      const truncatedText = text.substring(0, 20) + "...";

      return (
        <td style={generateStyle(cell)} key={idx}>
          <OverlayTrigger placement="top" overlay={<Tooltip>{text}</Tooltip>}>
            <span>{truncatedText}</span>
          </OverlayTrigger>
        </td>
      );
    } else {
      return (
        <td style={generateStyle(cell)} className="borderrigth" {...cell.getCellProps()} key={Math.random()}>
          {cell.render("Cell")}
        </td>
      );
    }
  };
  return (
    <tbody {...getTableBodyProps()}>
      {page.map((row, i) => {
        prepareRow(row);
        return (
          <tr
            {...row.getRowProps({
              onClick: () => onRowClick && onRowClick(row.original),
            })}
            key={Math.random()}
          >
            {row.cells.map((cell, idx) => {
              return renderCell(cell, idx);
            })}
          </tr>
        );
      })}
    </tbody>
  );
};

export default ControlledTableBody;
