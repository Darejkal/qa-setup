import * as React from "react";
import BasicTableComponent from "./components/basicTable";

export const BasicTable = ({
  columns,
  data,
  actions,
  addAction,
  settingAction,
  isShowFilter,
  buttonTitle,
  isLoading,
  customElement = null,
  filterOption,
  onRowClick,
  otherAction,
  otherActionText,
  showFooter,
  page,
  limit,
  onPageChange,
  onPageSizeChange,
  showLastRow
}) => {
  const columnsLocal = columns.map((co) => {
    const column = {
      Header: co.headerName,
      accessor: co.field,
      align: co.align,
      minWidth: co.minWidth,
      width: co.width,
    };
    if (co.sortable) {
      column.defaultCanSort = true;
      column.disableSortBy = false;
      column.sortType = co.sortType ?? "alphanumeric";
    } else {
      column.defaultCanSort = false;
      column.disableSortBy = true;
    }
    if (co.Cell) {
      column.Cell = co.Cell;
    }
    if (co.accessor) {
      column.accessor = co.accessor;
    }
    return column;
  });
  return (
    <BasicTableComponent
      columns={columnsLocal}
      data={data}
      addAction={addAction}
      actions={actions}
      settingAction={settingAction}
      isShowFilter={isShowFilter}
      buttonTitle={buttonTitle}
      isLoading={isLoading}
      customElement={customElement}
      filterOption={filterOption}
      onRowClick={onRowClick}
      otherAction={otherAction}
      otherActionText={otherActionText}
      showFooter={showFooter}
      page={page}
      limit={limit}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      showLastRow={showLastRow}
    />
  );
};
