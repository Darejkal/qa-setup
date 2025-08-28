import * as React from 'react';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
// constant
import { IItemDataSelect } from '../../../../stores/models/ICommon';
// style
import useStyles from '../styles';

type IProps = {
  label?: string;
  value?: string;
  items: IItemDataSelect[];
  disabled?: boolean;
  change: (val: string) => void;
};

export default function SelectType({ items, label, change, value, disabled }: Readonly<IProps>) {
  const style = useStyles();
  const handleChange = (event: SelectChangeEvent) => {
    change(event.target.value as string);
  };

  return (
    <Box className={`${style.flexItemCenter} ${style.gap10} ${style.marginTopBottom20}`}>
      <Box sx={{ minWidth: 200 }} className={`${style.flex1}`}>
        <FormControl fullWidth>
          <InputLabel>{label}</InputLabel>
          <Select
            value={value}
            label={label}
            onChange={handleChange}
            disabled={disabled}
          >
            {items.map(item => (
              <MenuItem key={item.value} value={item.value}>{item.title}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    </Box>
  );
}
