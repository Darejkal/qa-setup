import * as React from "react";
import { useTable, useSortBy, useGlobalFilter, usePagination } from "react-table";
import BasicTablePagination from "./basicTablePagination";
import BasicTableFunction from "./basicTableFunction";
import BasicTableHeader from "./basicTableHeader";
import BasicTableBody from "./basicTableBody";

export const BasicTableComponent = ({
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
  showFooter = true,
  page = 1,
  limit = 10,
  onPageChange,
  onPageSizeChange,
  showLastRow,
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
      initialState: { pageIndex: page - 1, pageSize: limit},
    },
    useGlobalFilter,
    useSortBy,
    usePagination,
  );
  const hasData = data && data.length > 0;
  if (!showFooter && tableInstance.state.pageSize !== 99999) {
    tableInstance.setPageSize(99999);
  }
  return (
    <>
      <BasicTableFunction
        tableInstance={tableInstance}
        actions={actions}
        addAction={addAction}
        settingAction={settingAction}
        isShowFilter={isShowFilter}
        buttonTitle={buttonTitle}
        isLoading={isLoading}
        customElement={customElement}
        filterOption={filterOption}
      />
      <div className="table-responsive">
        <table {...tableInstance.getTableProps()} className="table table-hover mb-0 table-bordered text-left">
          <BasicTableHeader tableInstance={tableInstance} />
          {hasData ? (
            <BasicTableBody tableInstance={tableInstance} onRowClick={onRowClick}  showLastRow={showLastRow}/>
          ) : (
            <tbody>
              <tr style={{ border: "1px solid #ededed" }}>
                <td colSpan={columns.length} className="text-center">
                  <p className="fw-bold"> No Data</p>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
      {hasData && showFooter && <BasicTablePagination tableInstance={tableInstance} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />}
      { !showFooter && (
        <>
          <div style={{paddingTop: '1rem'}}></div>
          <BasicTableFunction
            tableInstance={tableInstance}
            actions={actions}
            addAction={addAction}
            settingAction={settingAction}
            isShowFilter={isShowFilter}
            buttonTitle={buttonTitle}
            isLoading={isLoading}
            customElement={customElement}
            filterOption={filterOption}
          />
        </>
      )}
    </>
  );
};
export default BasicTableComponent;
