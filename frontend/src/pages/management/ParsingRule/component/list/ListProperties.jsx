import * as React from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@mui/material';
import { combineText } from 'helpers/string';

type IProps = {
  dataListDialog: any[];
};

export default function ListProperties({ dataListDialog }: Readonly<IProps>) {
  const [checked, setChecked] = React.useState([1]);

  const handleToggle = (value: number) => () => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];
    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }
    setChecked(newChecked);
  };

  return (
    <List sx={{ width: '100%', position: 'relative', overflow: 'auto', minHeight: 200, maxHeight: 300, '& ul': { paddingLeft: 1 } }} subheader={<li />}>
      {dataListDialog.map((item, i) => (
        <li key={combineText('dataListDialog', i)}>
          <ul>
            <ListItem
              key={combineText('ListItem', i)}
              secondaryAction={
                <Checkbox
                  edge="end"
                  onChange={handleToggle(i)}
                  checked={checked.indexOf(i) !== -1}
                />
              }
              disablePadding
            >
              <ListItemText primary={`${item.name}`} />
            </ListItem>
          </ul>
        </li>
      ))}
    </List>
  );
}