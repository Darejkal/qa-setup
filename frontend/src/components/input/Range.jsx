import React from 'react';
import { Range } from 'react-range';
import { Form } from 'react-bootstrap';

export default function InputRange({ step, value, min, max, style, widthLabel, label, onChange }) {
  const [values, setValues] = React.useState([value]);
  const minDisplay = min ? min : 0;
  const maxDisplay = max ? max : 100;
  const stepDisplay = step ? step : 0.1;
  const styleDisplay = style ?? { display: 'flex', alignItems: 'center' };
  const handleChange = (newValues) => {
    setValues(newValues);
    if (onChange) {
      onChange(newValues[0]);
    }
  };

  return (
    <div style={styleDisplay}>
      {label && <Form.Label style={{ width: widthLabel ? widthLabel : '250px', textTransform: 'capitalize' }} htmlFor="input-number">{label}</Form.Label>}
      <Range
        label="Select your value"
        isDragged={true}
        step={stepDisplay}
        min={minDisplay}
        max={maxDisplay}
        values={values}
        onChange={handleChange}
        renderTrack={({ props, children, indexes }) => {
          const min = minDisplay;
          const max = maxDisplay;
          const value = values[0];
          const percent = ((value - min) / (max - min)) * 100;
          return (
            <div
              {...props}
              style={{
                ...props.style,
                height: '4px',
                width: '90%',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: '90%',
                  width: `${percent}%`,
                  backgroundColor: '#845ADF',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: `${percent}%`,
                  top: 0,
                  height: '100%',
                  width: `${100 - percent}%`,
                  backgroundColor: '#845adf1a',
                }}
              />
              {children}
            </div>
          );
        }}
        renderThumb={({ props }) => (
          <div
            {...props}
            style={{
              ...props.style,
              height: '20px',
              width: '20px',
              borderRadius: '50px',
              backgroundColor: '#845ADF',
              position: 'relative',
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: '-20px',
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '12px',
                color: 'black',
                fontWeight: 'bold',
                textAlign: 'center',
              }}
            >
              {values[0]}
            </span>
          </div>
        )}
      />
    </div>
  );
}
