import * as React from "react";
import ControlledTable from "./components/controlledTable";

const ServerSidePaginationTable = ({
  columns,
  data,
  addAction,
  isShowFilter,
  buttonTitle,
  isLoading,
  customElement = null,
  filterOption,
  onRowClick,
  pagination,
  onPaginationChange,
  showFooter = true,
  highlightColumn = [],
  onHeaderCellClick = () => {},
}) => {
  const columnsLocal = columns.map((co) => {
    const column = {
      Header: co.headerName,
      accessor: co.field,
      align: co.align,
      minWidth: co.minWidth,
    };
    if (co.Cell) {
      column.Cell = co.Cell;
    }
    return column;
  });

  return (
    <ControlledTable
      columns={columnsLocal}
      data={data}
      addAction={addAction}
      isShowFilter={isShowFilter}
      buttonTitle={buttonTitle}
      isLoading={isLoading}
      customElement={customElement}
      filterOption={filterOption}
      onRowClick={onRowClick}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      showFooter={showFooter}
      onHeaderCellClick={onHeaderCellClick}
      highlightColumn={highlightColumn}
    />
  );
};

export default ServerSidePaginationTable;
