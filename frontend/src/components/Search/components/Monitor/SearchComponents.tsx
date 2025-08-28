import * as React from 'react';

import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Box, Grid, LinearProgress } from '@mui/material';
import SearchFilterComponent from './SearchFilterComponent';

interface IDataFields {
  id: number;
  text: string;
  value: string;
}
interface FilterProps {
  quick_filter: string;
  filters: { field: string; value: string }[];
}
interface SearchDataProps {
  tableData: any[];
  columnsInTable: GridColDef[];
  totalRecord: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  handlePaginationModelChange: (event: any) => void;
  dataFields?: IDataFields[];
  onFilterSearch: (updateFilterSearch: FilterProps) => void;
  isCheckTimeRange?: boolean;
}
export default function SearchComponent(props: Readonly<SearchDataProps>) {
  const screenHeight = (window.screen.height / 3) * 2;
  const onFilterChange = (updateFilterSearch: FilterProps) => {
    props.onFilterSearch(updateFilterSearch);
  };
  return (
    <Box>
      <Grid>
        <SearchFilterComponent
          isTimeRange={props.isCheckTimeRange}
          dataFields={props.dataFields}
          onQueryFilterChange={onFilterChange}
        />
        <Box
          display="flex"
          justifyContent="end"
          flexWrap="wrap"
          sx={{ display: 'flex', justifyContent: 'end', mb: 2, width: '100%', gap: 2 }}
        >
          <Box sx={{ height: screenHeight, width: '100%' }}>
            {props.isLoading && <LinearProgress />}
            <DataGrid
              rows={props.tableData}
              getRowId={(row: any) => row.data_id}
              columns={props.columnsInTable}
              rowCount={props.totalRecord}
              pageSizeOptions={[10, 20, 50]}
              paginationModel={{ page: props.page, pageSize: props.pageSize }}
              paginationMode="server"
              onPaginationModelChange={(event: any) => props.handlePaginationModelChange(event)}
            />
          </Box>
        </Box>
      </Grid>
    </Box>
  );
}
