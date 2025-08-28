import * as React from 'react';
import { GridColDef } from '@mui/x-data-grid';
import { Box, Dialog, Grid, LinearProgress, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { removeUnderLine } from '../../Config';
import { IQuerySearch, IDataFields } from '../../stores/ISearchState';

import SearchUi from './SearchUI';

interface SearchDataProps {
  tableData?: any[];
  columnsInTable: GridColDef[];
  totalRecord: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  handlePaginationModelChange: (event: any) => void;
  onQuerySearchChange: (updateFilter: IQuerySearch, type: string) => void;
  dataChart: { name: string; value: number }[];
  executionTime?: number[];
  dataFields?: IDataFields[];
  isAllValueZero?: string;
}
export default function MonitorComponent(props: Readonly<SearchDataProps>) {
  const {
    isLoading,
    executionTime,
  } = props;

  const screenHeight = (window.screen.height / 3) * 2;

  const handleSaveSearchQuery = (event: IQuerySearch, type: string) => {
    if (event.filters.length === 0) {
      processTime = 0;
    }
    props.onQuerySearchChange(event, type);
  };
  let processTime = 0;
  const tmpTime = executionTime;
  tmpTime?.forEach((item) => {
    processTime += item;
  });
  const [isShowDialog, setIsShowDialog] = React.useState(false);
  const [dataInfo, setDataInfo] = React.useState(null);

  const handleCloseDataInfo = () => {
    setIsShowDialog(false);
    setDataInfo(null);
  };

  const onDialogClose = (_: any, reason: string) => {
    if (reason === 'backdropClick') return;
    handleCloseDataInfo();
  };

  return (
    <Box>
      <Grid>
        <SearchUi onQueryFilterChange={handleSaveSearchQuery} dataFields={props.dataFields} />
        {processTime !== 0 && (
          <Grid item sx={{ display: 'flex', justifyContent: 'end' }} style={{ fontSize: '14px', fontWeight: 'bold' }}>
            <span>Execution Time: {processTime.toFixed(2)}s</span>
          </Grid>
        )}
        <Box
          display="flex"
          justifyContent="end"
          flexWrap="wrap"
          mt={1}
          sx={{ display: 'flex', justifyContent: 'end', mb: 2, width: '100%', gap: 2 }}
        >
          <Box sx={{ height: screenHeight, width: '100%' }}>
            {isLoading && <LinearProgress />}

          </Box>
        </Box>
      </Grid>
      <Dialog
        open={isShowDialog}
        onClose={onDialogClose}
        sx={{
          '& .MuiDialog-container': {
            '& .MuiPaper-root': {
              width: '100%',
              maxWidth: 500, // Set your width here
              height: '100%',
              maxHeight: 'auto',
            },
          },
        }}
      >
        <DialogTitle
          sx={{ display: 'flex', justifyContent: 'center' }}
          style={{ fontSize: 16, fontWeight: 'bold', borderBottom: '1px solid #ededed' }}
        >
          Parsed Log Detail
        </DialogTitle>
        {dataInfo && (
          <DialogContent>

            {Object.entries(dataInfo).map(([key, value]) => (
              <Grid item sx={{ mt: 1 }} key={key} style={{ listStyleType: 'none', marginBottom: 8 }}>
                {key !== 'fake_id' && (
                  <Grid>
                    <span style={{ fontWeight: 'bold', marginRight: 8 }}>{removeUnderLine(key)}:</span>
                    {value === null && <span style={{ color: '#ABABAB' }}>N/A</span>}
                    {value !== null && <span style={{ fontWeight: '400' }}>{value}</span>}
                  </Grid>
                )}
              </Grid>
            ))}
          </DialogContent>
        )}
        <DialogActions>
          <Button onClick={() => setIsShowDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
