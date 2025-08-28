import React from 'react';
import { Box } from '@mui/material';
import useStyles from 'themes/styles';
import { InputEL, CheckBoxEL } from 'components/Input';

type Iprop = {
  data: any;
  update: (val: any) => void;
};

export default function RuleTypeScore(props: Readonly<Iprop>) {
  const style = useStyles();
  const { data, update } = props;

  return (
    <Box className={`${style.flexJustStartAlignCenter} ${style.gap10} ${style.fontSize13}`}>
      <Box className={`${style.colorHeaderInput}`} sx={{ width: '200px' }}>Payload contain string</Box>
      <CheckBoxEL
        label=""
        checked={data.is_payload_checked}
        onChange={(e) => update({ ...data, is_payload_checked: !data.is_payload_checked })}
      />
      <InputEL
        change={(e) => update({ ...data, payload_contain: e.target.value })}
        value={data.payload_contain}
        disabled={!data.is_payload_checked}
      />
    </Box>
  );
}
