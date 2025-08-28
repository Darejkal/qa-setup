import { InputTab } from "components/input/Object/constants";
import CustomerService from "services/customerServices";

const getCustomers = async () => {
  try {
    const response = await CustomerService.fetchAll({ page: 1, size: 100000 });
    if (response.data.code === 2000) {
      return response.data.data ?? [];
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getCustomerNames = (customers, value, valueDisplay) => {
  return value.map((id, index) => {
    const existedCustomer = customers.find((f) => `${f.id}` === `${id}`);
    if (existedCustomer) {
      return existedCustomer.name;
    }
    return valueDisplay[index];
  });
};

const getCustomerName = (customers, value, valueDisplay) => {
  const existedCustomer = customers.find((f) => `${f.id}` === `${value}`);
  if (existedCustomer) {
    return existedCustomer.name;
  }
  return valueDisplay;
};

export const getCustomerDisplayValues = async (conditions) => {
  const existingCustomerCondition = conditions.some(
    (s) => s.tab === InputTab.Customer
  );
  if (existingCustomerCondition) {
    const customers = await getCustomers();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.Customer) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getCustomerNames(
          customers,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getCustomerName(customers, value, value_display);
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
