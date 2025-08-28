import { createSelector } from 'reselect';

// types
import { IDataTable } from './ISearchState';

// event table
const dataTableSelector = createSelector(
  (state: IDataTable) => state.data,
  (data) => data,
);
const isLoadingDataTableSelector = createSelector(
  (state: IDataTable) => state.isLoading,
  (isLoading) => isLoading,
);
const totalRecordDataTableSelector = createSelector(
  (state: IDataTable) => state.totalRecord,
  (totalRecord) => totalRecord,
);
const pageDataTableSelector = createSelector(
  (state: IDataTable) => state.page,
  (page) => page,
);
const pageSizeDataTableSelector = createSelector(
  (state: IDataTable) => state.pageSize,
  (pageSize) => pageSize,
);

export const eventDataDefault = {
  data: dataTableSelector,
  isLoading: isLoadingDataTableSelector,
  total: totalRecordDataTableSelector,
  page: pageDataTableSelector,
  pageSize: pageSizeDataTableSelector,
};
const logDataTableSelector = createSelector(
  (state: IDataTable) => state.data,
  (data) => data,
);
const logIsLoadingDataTableSelector = createSelector(
  (state: IDataTable) => state.isLoading,
  (isLoading) => isLoading,
);
const logTotalRecordDataTableSelector = createSelector(
  (state: IDataTable) => state.totalRecord,
  (totalRecord) => totalRecord,
);
const logPageDataTableSelector = createSelector(
  (state: IDataTable) => state.page,
  (page) => page,
);
const logPageSizeDataTableSelector = createSelector(
  (state: IDataTable) => state.pageSize,
  (pageSize) => pageSize,
);
export const logDataDefault = {
  isLoading: logIsLoadingDataTableSelector,
  data: logDataTableSelector,
  total: logTotalRecordDataTableSelector,
  page: logPageDataTableSelector,
  pageSize: logPageSizeDataTableSelector,
};
const rawDataTableSelector = createSelector(
  (state: IDataTable) => state.data,
  (data) => data,
);
const rawIsLoadingDataTableSelector = createSelector(
  (state: IDataTable) => state.isLoading,
  (isLoading) => isLoading,
);
const rawTotalRecordDataTableSelector = createSelector(
  (state: IDataTable) => state.totalRecord,
  (totalRecord) => totalRecord,
);
const rawPageDataTableSelector = createSelector(
  (state: IDataTable) => state.page,
  (page) => page,
);
const rawPageSizeDataTableSelector = createSelector(
  (state: IDataTable) => state.pageSize,
  (pageSize) => pageSize,
);
export const rawDataDefault = {
  isLoading: rawIsLoadingDataTableSelector,
  data: rawDataTableSelector,
  total: rawTotalRecordDataTableSelector,
  page: rawPageDataTableSelector,
  pageSize: rawPageSizeDataTableSelector,
};

export type ICommonState = {
  operator: [];
  historySearch: [];
  dataField: [];
  searchQueryItem: {};
};
export const historySearchSelector = createSelector(
  (state: ICommonState) => state.historySearch,
  (historySearch) => historySearch,
);

export const operatorSelector = createSelector(
  (state: ICommonState) => state.operator,
  (operator) => operator,
);
