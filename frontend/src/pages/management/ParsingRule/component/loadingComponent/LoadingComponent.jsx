import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';

import useStyles from '../../styles';

export default function LoadingComponent() {
  const style = useStyles();
  return (
    <Box className={`${style.marginTopBottom20} ${style.flexJustCenter}`}>
      <Box>
        <CircularProgress />
      </Box>
    </Box>
  );
}
