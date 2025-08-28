import React from 'react';
import { Form } from 'react-bootstrap';
import TextInput from './TextInput';
import Number from './Number';
// import DateTimeFieldCustom from '../DateTimeField';
import DateTimeFieldCustom from './Datetime';
import './Selection.scss'
import DatePicker from './DatePicker';

const DynamicInput = ({
  text,
  id,
  inputType = 'String',
  maxLength,
  label,
  labelWidth = 200,
  value,
  disabled,
  placeholder,
  helperText,
  change,
  hasShowTooltip = false,
  style,
  isVerticalLayout,
  handleDateTimeChange,
  isShowTooltip,
  portalId,
}) => {
  let InputComponent;
  switch (inputType.toLowerCase()) {
    case 'number':
      InputComponent = Number;
      break;
    case 'datetime':
      InputComponent = DateTimeFieldCustom;
      break;
      case 'string':
      InputComponent = TextInput;
      break;
    case 'date':
      InputComponent = DatePicker;
      break;
    default:
      InputComponent = TextInput;
      break;
  }
  return (
    <InputComponent
      id={id}
      label={label || text}
      maxLength={maxLength}
      labelWidth={labelWidth}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      helperText={helperText}
      change={change}
      hasShowTooltip={hasShowTooltip}
      isVerticalLayout={true}
      portalId={portalId}
      isShowTooltip={isShowTooltip}
    />
  );
};

export default DynamicInput;