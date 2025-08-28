import clsx from "clsx";
import "./basicTableHeader.scss";

export const BasicTableHeader = ({ tableInstance, onHeaderCellClick, highlightColumn = [] }) => {
  const {
    headerGroups, // headerGroups, if your table has groupings
  } = tableInstance;

  const generateStyle = (column) => {
    const sty = { textAlign: "right", background: "#ffffff", color: "#333335", textTransform: "capitalize", fontWeight: 'bold'  };
    // const sty = { textAlign: "left", background: "#845adf", color: "#fff", textTransform: "capitalize" };
    if (column.minWidth) {
      sty.minWidth = column.minWidth + "px";
    }
    if (column.width) {
      sty.width = column.width + "px";
    }
    return sty;
  };

  return (
    <thead>
      {headerGroups.map((headerGroup) => (
        <tr {...headerGroup.getHeaderGroupProps()} key={Math.random()}>
          {headerGroup.headers.map((column) => (
            <th
              {...column.getHeaderProps(column.getSortByToggleProps())}
              onClick={(e) => {
                column.getHeaderProps(column.getSortByToggleProps()).onClick(e);
                onHeaderCellClick && onHeaderCellClick(column);
              }}
              className={column.className}
              key={Math.random()}
              style={generateStyle(column)}
            >
              <div className={clsx("hstack gap-1 basic-table-header-wrapper", column.defaultCanSort && "basic-table-header-wrapper--can-sort")}>
                {onHeaderCellClick && !highlightColumn.includes(column.id) && <i className="bx bx-filter-alt" style={{ opacity: "0.7" }}></i>}
                {highlightColumn.includes(column.id) && <i className="bx bxs-filter-alt"></i>}
                <span className="basic-table-header-wrapper_tabletitle">{column.render("Header")}</span>
                {column.defaultCanSort && (
                  <span
                    className={clsx("basic-table-header-wrapper_sort-icon", column.isSorted && "basic-table-header-wrapper_sort-icon--is-sorted")}
                  >
                    {column.isSortedDesc ? <i className="bx bx-down-arrow-alt" /> : <i className="bx bx-up-arrow-alt" />}
                  </span>
                )}
              </div>
            </th>
          ))}
        </tr>
      ))}
    </thead>
  );
};

export default BasicTableHeader;
