export const  validate = (defaultData, setHelperText) => {
  let isValid = true;
  let errors = {
    name: '',
    sourceStatusId: '',
    destinationStatusId: ''
  };

  if (!defaultData.name) {
    errors.name = 'Name is required.';
    isValid = false;
  }
  if (!defaultData.sourceStatusId) {
    errors.sourceStatusId = 'Source Status is required.';
    isValid = false;
  }
  if (!defaultData.destinationStatusId) {
    errors.destinationStatusId = 'Destination Status is required.';
    isValid = false;
  }
  if ((defaultData.sourceStatusId || defaultData.destinationStatusId) && (defaultData.sourceStatusId === defaultData.destinationStatusId)) {
    errors.sourceStatusId = 'Source and Destination statuses cannot be the same.';
    errors.destinationStatusId = 'Source and Destination statuses cannot be the same.';
    isValid = false;
  }
  setHelperText(errors);
  return isValid;
};