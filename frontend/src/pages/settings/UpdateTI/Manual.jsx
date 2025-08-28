import React, { useMemo } from 'react';
import SingleSelect from 'components/input/singleSelect'
import { getManualTypeOptions, getManualValueOptions } from './helpers';

export default function Manual({ data, setData, validation }) {

  const handleChangeType = (value) => {
    setData({ ...data, type: value.value });
  };
  const handleChangeValue = (value) => {
    setData({ ...data, value: value.value });
  };

  const handleTimeChange = (value) => {
    setData({ ...data, value });
  };

  const valueOptions = useMemo(() => getManualValueOptions(data.type), [data.type]);

  const renderValueField = () => {
    if (data.type === 'Time') {
      const hourlyOptions = valueOptions.filter(f => f.value < 24);
      const value = data.value;
      const hourlyValue = value.length > 0 ? value[0] : 0;
      const hourlySelectedOption = hourlyOptions.find(f => f.value === hourlyValue);
      const minutelyValue = value.length > 1 ? value[1] : 0;
      const minutelySelectedOptioin = valueOptions.find(f => f.value === minutelyValue);
      return (
        <>
          <SingleSelect
            title='Hourly At'
            listOptions={hourlyOptions}
            selected={hourlySelectedOption}
            onSelect={selected => {
              const value = selected.value;
              handleTimeChange([value, minutelyValue]);
            }}
            helperText={validation?.value}
          />
          <div style={{ marginTop: '12px' }}>
            <SingleSelect
              title='Minutely At'
              listOptions={valueOptions}
              selected={minutelySelectedOptioin}
              onSelect={selected => {
                const value = selected.value;
                handleTimeChange([hourlyValue, value]);
              }}
              helperText={validation?.value}
            />
          </div >
        </>
      );
    }
    const valueSelected = valueOptions.find(f => f.value === data.value);
    return <SingleSelect
      listOptions={valueOptions}
      selected={valueSelected}
      onSelect={handleChangeValue}
      helperText={validation?.value}
    />;
  };

  const typeOptions = useMemo(() => getManualTypeOptions(), []);
  const typeSelected = useMemo(() => typeOptions.find(f => f.value === data.type), [data.type, typeOptions]);

  return (
    <>
      <SingleSelect
        listOptions={typeOptions}
        selected={typeSelected}
        onSelect={handleChangeType}
        helperText={validation?.type}
      />
      <div style={{ marginTop: '12px' }}>
        {renderValueField()}
      </div>
    </>
  );
}
