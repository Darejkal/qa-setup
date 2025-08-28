import { InputTab } from "components/input/Object/constants";
import CustomerServices from "services/customerServices";

const getCustomerMachines = async () => {
  try {
    const response = await CustomerServices.getCustomerMachine();
    if (response.data.code === 2000) {
      return response.data.data.filter((e) => e.Machine_Customer.length > 0);
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getCustomerMachineNames = (customerMachines, value, valueDisplay) => {
  let machineCustomers = [];
  customerMachines.forEach((cm) => {
    machineCustomers = [...machineCustomers, ...(cm.Machine_Customer ?? [])];
  });
  return value.map((id, index) => {
    const existedCustomerMachine = machineCustomers.find(
      (f) => `${f.id}` === `${id}`
    );
    if (existedCustomerMachine) {
      return existedCustomerMachine.machine_name;
    }
    return valueDisplay[index];
  });
};

const getCustomerMachineName = (customerMachines, value, valueDisplay) => {
  let machineCustomers = [];
  customerMachines.forEach((cm) => {
    machineCustomers = [...machineCustomers, ...(cm.Machine_Customer ?? [])];
  });
  const existedCustomerMachine = machineCustomers.find(
    (f) => `${f.id}` === `${value}`
  );
  if (existedCustomerMachine) {
    return existedCustomerMachine.machine_name;
  }
  return valueDisplay;
};

export const getCustomerMachineDisplayValues = async (conditions) => {
  const existingCustomerMachineCondition = conditions.some(
    (s) => s.tab === InputTab.CustomerMachine
  );
  if (existingCustomerMachineCondition) {
    const customerMachines = await getCustomerMachines();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.CustomerMachine) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getCustomerMachineNames(
          customerMachines,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getCustomerMachineName(
        customerMachines,
        value,
        value_display
      );
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
