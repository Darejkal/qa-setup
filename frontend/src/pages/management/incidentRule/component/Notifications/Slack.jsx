import * as React from 'react';
import { Box, TextField } from '@mui/material';
import _ from 'lodash';
import { IRule } from '../../stores/IIncidentRule';

// style
import useStyles from '../../styles';

type IProps = {
  data: IRule;
  update: (data: IRule) => void;
};
export default function NotificationSlack({ data, update }: Readonly<IProps>) {
  const style = useStyles();
  const errorMessage = '';
  const handleChangeValue = (event: React.ChangeEvent<HTMLInputElement>) => {
    const notificationConfig = _.clone(data.notification_config);
    update({
      ...data,
      notification_config: notificationConfig,
    });
  };
  return (
    <Box
      sx={{ border: '1px solid #ededed', borderRadius: '5px', borderStyle: 'outset', padding: '15px', marginLeft: '15px' }}
    >
      <Box className={`${style.flexItemCenter} ${style.flexJustBetweenAlignCenter} ${style.gap10} ${style.marginBottom20}`}>
        <Box className={style.flex1}>
          <TextField
            name="channel_id"
            label="Channel ID"
            size="small"
            fullWidth
            error={!!errorMessage}
            helperText={errorMessage}
            required
            inputProps={{ maxLength: 255 }}
            onChange={handleChangeValue}
          />
        </Box>
      </Box>
    </Box>
  );
}
