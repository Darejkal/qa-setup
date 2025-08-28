export const statusToString = (value) => {
  if (value === null) {
    return 'N/A';
  }
  if (value === 0) {
    return 'Active';
  }
  if (value === 1) {
    return 'InActive';
  }
  if (value === 2) {
    return 'Closed';
  }
  return value;
};
