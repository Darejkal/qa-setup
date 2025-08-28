import { InputTab } from "components/input/Object/constants";
import CustomerServices from "services/customerServices";

const getNetworkRanges = async () => {
  try {
    const response = await CustomerServices.getCustomerNetwork();
    if (response.data.code === 2000) {
      return response.data.data.filter((e) => e.NetworkIP_Customer.length > 0);
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getNetworkRangeNames = (networkRanges, value, valueDisplay) => {
  let networkIPCustomers = [];
  networkRanges.forEach((cm) => {
    networkIPCustomers = [
      ...networkIPCustomers,
      ...(cm.NetworkIP_Customer ?? []),
    ];
  });
  return value.map((id, index) => {
    const existedNetworkRange = networkIPCustomers.find(
      (f) => `${f.id}` === `${id}`
    );
    if (existedNetworkRange) {
      return existedNetworkRange.name;
    }
    return valueDisplay[index];
  });
};

const getNetworkRangeName = (networkRanges, value, valueDisplay) => {
  let networkIPCustomers = [];
  networkRanges.forEach((cm) => {
    networkIPCustomers = [
      ...networkIPCustomers,
      ...(cm.NetworkIP_Customer ?? []),
    ];
  });
  const existedNetworkRange = networkIPCustomers.find(
    (f) => `${f.id}` === `${value}`
  );
  if (existedNetworkRange) {
    return existedNetworkRange.name;
  }
  return valueDisplay;
};

export const getNetworkRangeDisplayValues = async (conditions) => {
  const existingNetworkRangeCondition = conditions.some(
    (s) => s.tab === InputTab.NetworkRange
  );
  if (existingNetworkRangeCondition) {
    const networkRanges = await getNetworkRanges();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.NetworkRange) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getNetworkRangeNames(
          networkRanges,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getNetworkRangeName(
        networkRanges,
        value,
        value_display
      );
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
