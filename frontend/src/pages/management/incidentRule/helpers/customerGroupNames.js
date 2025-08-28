import { InputTab } from "components/input/Object/constants";
import CustomerGroupService from "services/customerGroupServices";

const getCustomerGroups = async () => {
  try {
    const response = await CustomerGroupService.fetchAll({
      page: 1,
      size: 100000,
    });
    if (response.data.code === 2000) {
      return response.data.data.filter((e) => e.customer.length > 0);
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getCustomerGroupNames = (customerGroups, value, valueDisplay) => {
  return value.map((id, index) => {
    const existedCustomerGroup = customerGroups.find(
      (f) => `${f.id}` === `${id}`
    );
    if (existedCustomerGroup) {
      return existedCustomerGroup.name;
    }
    return valueDisplay[index];
  });
};

const getCustomerGroupName = (customerGroups, value, valueDisplay) => {
  const existedCustomerGroup = customerGroups.find(
    (f) => `${f.id}` === `${value}`
  );
  if (existedCustomerGroup) {
    return existedCustomerGroup.name;
  }
  return valueDisplay;
};

export const getCustomerGroupDisplayValues = async (conditions) => {
  const existingCustomerGroupCondition = conditions.some(
    (s) => s.tab === InputTab.CustomerGroup
  );
  if (existingCustomerGroupCondition) {
    const customerGroups = await getCustomerGroups();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.CustomerGroup) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getCustomerGroupNames(
          customerGroups,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getCustomerGroupName(
        customerGroups,
        value,
        value_display
      );
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
