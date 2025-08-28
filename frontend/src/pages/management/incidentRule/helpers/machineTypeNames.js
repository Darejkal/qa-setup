import { InputTab } from "components/input/Object/constants";
import MachineTypeServices from "services/machineTypeServices";

const getMachineTypes = async () => {
  try {
    const response = await MachineTypeServices.fetchAll();
    if (response?.data.code === 2000) {
      return response.data.data ?? [];
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getMachineTypeNames = (machineTypes, value, valueDisplay) => {
  return value.map((id, index) => {
    const existedMachineType = machineTypes.find((f) => `${f.id}` === `${id}`);
    if (existedMachineType) {
      return existedMachineType.name;
    }
    return valueDisplay[index];
  });
};

const getMachineTypeName = (machineTypes, value, valueDisplay) => {
  const existedMachineType = machineTypes.find((f) => `${f.id}` === `${value}`);
  if (existedMachineType) {
    return existedMachineType.name;
  }
  return valueDisplay;
};

export const getMachineTypeDisplayValues = async (conditions) => {
  const existingMachineTypeCondition = conditions.some(
    (s) => s.tab === InputTab.MachineType
  );
  if (existingMachineTypeCondition) {
    const machineTypes = await getMachineTypes();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.MachineType) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getMachineTypeNames(
          machineTypes,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getMachineTypeName(
        machineTypes,
        value,
        value_display
      );
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
