export function getDisplayValue(value) {
  return JSON.stringify(value);
}

export const getIntervalUnitOptions = () => {
  return [
    { value: 'minute', label: 'Minute' },
    { value: 'hour', label: 'Hour' },
    { value: 'day', label: 'Day' },
  ];
};

export const getManualTypeOptions = () => {
  return [
    { value: 'Time', label: 'Time' },
    { value: 'WeeklyDay', label: 'Weekly Day' },
    { value: 'MonthlyDay', label: 'Monthly Day' },
    { value: 'YearlyMonth', label: 'Yearly Month' },
  ];
};

export const getManualValueOptions = (type) => {
  if (type === 'WeeklyDay') {
    return [
      { value: 0, label: 'Monday' }, { value: 1, label: 'Tuesday' }, { value: 2, label: 'Wednesday' }, { value: 3, label: 'Thursday' }, { value: 4, label: 'Friday' }, { value: 5, label: 'Saturday' }, { value: 6, label: 'Sunday' },
    ];
  }
  if (type === 'MonthlyDay') {
    return [
      { value: 1, label: '01' }, { value: 2, label: '02' }, { value: 3, label: '03' }, { value: 4, label: '04' }, { value: 5, label: '05' }, { value: 6, label: '06' }, { value: 7, label: '07' }, { value: 8, label: '08' }, { value: 9, label: '09' }, { value: 10, label: '10' }, { value: 11, label: '11' }, { value: 12, label: '12' }, { value: 13, label: '13' }, { value: 14, label: '14' }, { value: 15, label: '15' }, { value: 16, label: '16' }, { value: 17, label: '17' }, { value: 18, label: '18' }, { value: 19, label: '19' }, { value: 20, label: '20' }, { value: 21, label: '21' }, { value: 22, label: '22' }, { value: 23, label: '23' }, { value: 24, label: '24' }, { value: 25, label: '25' }, { value: 26, label: '26' }, { value: 27, label: '27' }, { value: 28, label: '28' }, { value: 29, label: '29' }, { value: 30, label: '30' }, { value: 31, label: '31' },
    ];
  }
  if (type === 'YearlyMonth') {
    return [
      { value: 1, label: '01' }, { value: 2, label: '02' }, { value: 3, label: '03' }, { value: 4, label: '04' }, { value: 5, label: '05' }, { value: 6, label: '06' }, { value: 7, label: '07' }, { value: 8, label: '08' }, { value: 9, label: '09' }, { value: 10, label: '10' }, { value: 11, label: '11' }, { value: 12, label: '12' },
    ];
  }

  return [
    { value: 0, label: '00' }, { value: 1, label: '01' }, { value: 2, label: '02' }, { value: 3, label: '03' }, { value: 4, label: '04' }, { value: 5, label: '05' }, { value: 6, label: '06' }, { value: 7, label: '07' }, { value: 8, label: '08' }, { value: 9, label: '09' }, { value: 10, label: '10' }, { value: 11, label: '11' }, { value: 12, label: '12' }, { value: 13, label: '13' }, { value: 14, label: '14' }, { value: 15, label: '15' }, { value: 16, label: '16' }, { value: 17, label: '17' }, { value: 18, label: '18' }, { value: 19, label: '19' }, { value: 20, label: '20' }, { value: 21, label: '21' }, { value: 22, label: '22' }, { value: 23, label: '23' }, { value: 24, label: '24' }, { value: 25, label: '25' }, { value: 26, label: '26' }, { value: 27, label: '27' }, { value: 28, label: '28' }, { value: 29, label: '29' }, { value: 30, label: '30' }, { value: 31, label: '31' }, { value: 32, label: '32' }, { value: 33, label: '33' }, { value: 34, label: '34' }, { value: 35, label: '35' }, { value: 36, label: '36' }, { value: 37, label: '37' }, { value: 38, label: '38' }, { value: 39, label: '39' }, { value: 40, label: '40' }, { value: 41, label: '41' }, { value: 42, label: '42' }, { value: 43, label: '43' }, { value: 44, label: '44' }, { value: 45, label: '45' }, { value: 46, label: '46' }, { value: 47, label: '47' }, { value: 48, label: '48' }, { value: 49, label: '49' }, { value: 50, label: '50' }, { value: 51, label: '51' }, { value: 52, label: '52' }, { value: 53, label: '53' }, { value: 54, label: '54' }, { value: 55, label: '55' }, { value: 56, label: '56' }, { value: 57, label: '57' }, { value: 58, label: '58' }, { value: 59, label: '59' },
  ];
};

export const getDefaultScheduler = (type = 'interval') => {
  if (type === 'interval') {
    return {
      type: type,
      value: {
        unit: 'day',
        value: 1,
      },
    };
  }
  return {
    type: type,
    value: {
      type: 'WeeklyDay',
      value: 1,
    },
  };
};

export const getSchedulerFormFromScheduler = (scheduler) => {
  if (scheduler.scheduler_type === 'interval') {
    return {
      type: 'interval',
      value: {
        unit: scheduler.interval_unit,
        value: scheduler.interval,
      },
    };
  }
  let type = 'Time';
  let value = [scheduler.hourly_at ?? 0, scheduler.minutely_at ?? 0];
  if (scheduler.yearly_month) {
    type = 'YearlyMonth';
    value = scheduler.yearly_month;
  }
  if (scheduler.monthly_day) {
    type = 'MonthlyDay';
    value = scheduler.monthly_day;
  }
  if (scheduler.weekly_day || scheduler.weekly_day === 0) {
    type = 'WeeklyDay';
    value = scheduler.weekly_day;
  }
  return {
    type: 'manual',
    value: {
      type: type,
      value: value,
    },
  };
};

export const validate = (schedulerForm) => {
  let isValid = true;
  const validation = {
    type: '',
    interval: {},
    manual: {},
  };
  if (!schedulerForm.type) {
    isValid = false;
    validation.type = 'Type is required';
  }
  if (schedulerForm.type === 'interval' && !(schedulerForm.value).unit) {
    isValid = false;
    validation.interval.unit = 'Unit is required';
  }
  if (schedulerForm.type === 'interval') {
    const intervalValue = (schedulerForm.value).value;
    if (!intervalValue || Number(intervalValue) <= 0) {
      isValid = false;
      validation.interval.value = 'Value must be greater than zero';
    }
    if (Number(intervalValue) > 1000000000) {
      isValid = false;
      validation.interval.value = 'Value must be from 1 to 1.000.000.000';
    }
  }
  if (schedulerForm.type === 'manual') {
    if (!(schedulerForm.value).type) {
      isValid = false;
      validation.manual.type = 'ManualType is required';
    }
  }
  return [isValid, validation];
};

export const getRequestParams = (scheduler, schedulerForm) => {
  let manualParams = {};
  if (schedulerForm.type === 'manual') {
    const value = schedulerForm.value;
    if (value.type === 'YearlyMonth') {
      manualParams = {
        minutely_at: 0,
        hourly_at: 0,
        monthly_day: null,
        weekly_day: null,
        yearly_month: value.value,
      };
    } else if (value.type === 'MonthlyDay') {
      manualParams = {
        minutely_at: 0,
        hourly_at: 0,
        weekly_day: null,
        monthly_day: value.value,
        yearly_month: null,
      };
    } else if (value.type === 'WeeklyDay') {
      manualParams = {
        minutely_at: 0,
        hourly_at: 0,
        weekly_day: value.value,
        monthly_day: null,
        yearly_month: null,
      };
    } else if (value.type === 'Time') {
      manualParams = {
        minutely_at: (value.value)[1] ?? 0,
        hourly_at: (value.value)[0] ?? 0,
        weekly_day: null,
        monthly_day: null,
        yearly_month: null,
      };
    }
  }
  let intervalParams = {};
  if (schedulerForm.type === 'interval') {
    const value = schedulerForm.value;
    intervalParams = {
      interval: Number(value.value),
      interval_unit: value.unit,
    };
  }
  const params = {
    url: scheduler.url,
    apikey: scheduler.apikey,
    ref_set_list: scheduler.ref_set_list,
    scheduler_enable: scheduler.scheduler_enable,
    scheduler_type: schedulerForm.type,
    ...intervalParams,
    ...manualParams,
  };
  return params;
};
