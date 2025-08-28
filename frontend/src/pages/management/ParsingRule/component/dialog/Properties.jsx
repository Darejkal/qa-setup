import * as React from 'react';
import { Box, Button, DialogActions, TextField } from '@mui/material';

// i18n
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';

// CONSTANTS
import { DIALOG_PARSER } from 'configs/index';

// component
import DividingLine from 'components/dividingLine/DividingLine';
import DataListApi from '../list/ListProperties';
import LoadingComponent from '../loadingComponent/LoadingComponent';

import { setOpenDialogByType } from '../../stores/action';
import useStyles from '../../styles';

type IProps = {
  handleCloseDialog: () => void;
};

export default function Properties({ handleCloseDialog }: Readonly<IProps>) {
  const { t } = useTranslation('t');
  const style = useStyles();
  const dispatch = useDispatch();

  const [mockData, setMockData] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setMockData([]);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(true);
      }
    };
    setTimeout(() => fetchData(), 1000);
  }, []);

  const handleOpenDialog = (type: string) => {
    dispatch(setOpenDialogByType(true, type));
  };

  return (
    <>
      <Box className={`${style.width80percent} ${style.margin12}`}>
        <TextField
          size="small"
          label={t('parser_filter')}
          variant="outlined"
          fullWidth
        />
      </Box>

      {isLoading && <LoadingComponent />}
      <DataListApi dataListDialog={mockData} />

      <DividingLine />
      <DialogActions className={`${style.flexJustBetween} ${style.margin12}`}>
        <Button variant="outlined" onClick={() => handleOpenDialog(DIALOG_PARSER.CREATE_PROPERTY)}>
          {t('parser_create_new')}
        </Button>
        <Box>
          <Button className={style.marginRight2} variant="contained" onClick={handleCloseDialog}>
            {t('parser_save')}
          </Button>
          <Button variant="outlined" onClick={handleCloseDialog}>
            {t('parser_go_back')}
          </Button>
        </Box>
      </DialogActions>
    </>
  );
}
