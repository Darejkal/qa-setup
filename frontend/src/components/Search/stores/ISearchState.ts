import { Dayjs } from 'dayjs';

export enum ISearchActionTypes {
  FETCH_EVENTS = 'FETCH_EVENTS',
  FETCH_LOGS = 'FETCH_LOGS',
  FETCH_RAWS = 'FETCH_RAWS',
  FETCH_OPERATOR = 'FETCH_OPERATOR',
  FETCH_HISTORY_SEARCH = 'FETCH_HISTORY_SEARCH',
  FETCH_DATA_FIELDS = 'FETCH_DATA_FIELDS',
  FETCH_SEARCH_QUERY_ITEM = 'FETCH_SEARCH_QUERY_ITEM',
}

export type ICondition = {
  field: string;
  operator: string;
  value: any;
};
export type IQuerySearch = {
  name: string;
  hotdataonly: any; // 1 = search event; other is logs
  quick_filter: string;
  check_is_interval: boolean;
  from: Dayjs | null;
  to: Dayjs | null;
  filters: ICondition[];
  interval: any;
};
export type IDataTable = {
  data: [];
  isLoading: boolean;
  totalRecord: number;
  page: number;
  pageSize: number;
};
export type ISearchActionCreator = {
  type: string;
  payload: IDataTable;
};
export type IItemOperator = {
  key: string;
  name: string;
};

export type IQuerySearchItem = {
  id?: number;
  field: string;
  operator: string;
  value: any;
};

export interface IDataFields {
  id: number;
  text: string;
  value: string;
}
export interface FilterProps {
  quick_filter: string;
  filters: { field: string; value: string }[];
}

export interface IDataChart {
  dataChart: { name: string; value: string | number }[];
  totalCount: number;
  dataKey: string;
}
