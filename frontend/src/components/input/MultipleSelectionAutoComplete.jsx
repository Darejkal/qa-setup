import React, { useState } from "react";
import Select from "react-select";
import "./MultipleSelectionAutoComplete.scss";

const MultipleSelectionAutoComplete = ({
  label,
  value,
  options = [],
  helperText,
  disableClearable = true,
  onChange,
  onBlur,
  placeholder,
  disabled,
  style,
  menuPlacement = "auto",
  ...rest
}) => {
  const [option, setOption] = useState([]);
  const [valued, setValued] = useState([]);
  const styleDisplay = style ?? { flex: 1 };

  const handleChange = (newValue) => {
    setValued(newValue);
    if (onChange) {
      onChange(newValue);
    }
  };
  React.useEffect(() => {
    const changeListOptions = options?.map((item) => ({
      value: item.value || item.id || item,
      id: item.value || item.id || item,
      label: item.label || item,
    }));
    setOption(changeListOptions);
  }, [options]);

  React.useEffect(() => {
    const changeListValue = value.map((item) => ({
      value: item.value || item.id || item,
      id: item.value || item.id || item,
      label: item.label || item,
    }));
    setValued(changeListValue);
  }, [value]);

  return (
    <div style={styleDisplay}>
      {label && <p className="fw-semibold mb-2">{label}</p>}
      <Select
        isMulti
        className="basic-multi-select multiple-selection-autoComplete"
        isSearchable
        menuPlacement={menuPlacement}
        classNamePrefix="Select2"
        options={option}
        value={valued}
        onChange={handleChange}
        isDisabled={disabled}
        onBlur={() => {
          onBlur && onBlur();
        }}
        placeholder={placeholder}
        isClearable={false}
        classNames={{
          control: (state) => {
            let className = "Select2";
            if (helperText) {
              className += " is-invalid";
            }
            if (state.isFocused) {
              className += " is-focused";
            }
            return className;
          },
        }}
      />
      {!!helperText && <div className="selection-autoComplete_helper-text">{helperText}</div>}
    </div>
  );
};

export default MultipleSelectionAutoComplete;
