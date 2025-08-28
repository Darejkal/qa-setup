import * as React from "react";
import { useTable, useSortBy, useGlobalFilter, usePagination } from "react-table";
import BasicTableFunction from "./basicTableFunction";
import BasicTableHeader from "./basicTableHeader";
import ControlledTableBody from "./controlledTableBody";
import ControlledTablePagination from "./controlledTablePagination";

export const ControlledTable = ({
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
  showFooter,
  onHeaderCellClick,
  highlightColumn,
}) => {
  const customFilter = (value, row, filter) => {
    if (typeof value === "number") {
      return value >= parseFloat(filter);
    } else if (typeof value === "string") {
      return value.toLowerCase().includes(filter.toLowerCase());
    } else {
      return false;
    }
  };

  const tableInstance = useTable(
    {
      columns: columns,
      data: data,
      filterTypes: { customFilter },
      manualPagination: true,
    },
    useGlobalFilter,
    useSortBy,
    usePagination
  );

  return (
    <>
      <BasicTableFunction
        tableInstance={tableInstance}
        addAction={addAction}
        isShowFilter={isShowFilter}
        buttonTitle={buttonTitle}
        isLoading={isLoading}
        customElement={customElement}
        filterOption={filterOption}
      />
      <div className="table-responsive">
        <table {...tableInstance.getTableProps()} className="table table-hover mb-0 table-bordered text-center">
          <BasicTableHeader tableInstance={tableInstance} onHeaderCellClick={onHeaderCellClick} highlightColumn={highlightColumn} />
          <ControlledTableBody tableInstance={tableInstance} onRowClick={onRowClick} />
        </table>
      </div>
      {showFooter && <ControlledTablePagination pagination={pagination} onPaginationChange={onPaginationChange} />}
    </>
  );
};
export default ControlledTable;
