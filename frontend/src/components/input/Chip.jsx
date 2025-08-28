import React from 'react';
import { Form, Alert, Button, Badge } from 'react-bootstrap';

export default function Chip({
  label,
  data,
  onchange
}) {

  const [text, setText] = React.useState('');

  const [listChip, setListChip] = React.useState([]);
  const handleRemove8 = (value) => {
    const newList = listChip.filter((item) => item !== value);
    setListChip(newList);
  };

  const handleEnter = (e) => {
    if (e.keyCode === 13) {
      if (!text.trim()) {
        setHelperText('Required!');
        return;
      }
      if (listChip.includes(text)) {
        setHelperText('The value already exists!');
        return;
      }
      setHelperText('')
      const arrayChip = [...listChip, text.trim()];
      setListChip(arrayChip)
      setText('');
      if (onchange) {
        onchange(arrayChip);
      }
    }
  };

  const onBlur = () => {
    setHelperText('');
  }

  const [helperText, setHelperText] = React.useState('');

  React.useEffect(() => {
    if (data) {
      setListChip(data);
    }
  }, []);


  return (
    <div>
      <div>
        <Form.Label htmlFor="input-label">{label}</Form.Label>
        <Form.Control
          type="text"
          id="input-label"
          onKeyDown={handleEnter}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={onBlur}
          className={!!helperText ? 'is-invalid' : ''}
        />
      </div>
      {listChip.map((item) => {
        return (
          <Badge bg="none" key={Math.random()}>
            <Alert
              variant='solid-primary'
              style={{ display: 'flex', alignItems: 'center', padding: '0 0 0 8px' }}
              className="  rounded-pill"
            >
              <div>{item}</div>
              <Button
                variant=''
                type="button"
                className="btn-close"
                data-bs-dismiss="alert"
                aria-label="Close"
                onClick={() => handleRemove8(item)
                }
              ><i className={`bi bi-x solid-primary`}></i></Button>
            </Alert>
          </Badge>
        )
      })}
      <div style={{ color: '#dc3545', paddingLeft: '4px' }}>
        {helperText}
      </div>
    </div>
  );
}
