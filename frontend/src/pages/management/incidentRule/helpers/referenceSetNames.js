import { InputTab } from "components/input/Object/constants";
import referenceSetServices from "services/referenceSetServices";

const getReferenceSets = async () => {
  const params = {
    page: 1,
    size: 10000,
  };
  try {
    const response = await referenceSetServices.fetchAll(params);
    if (response?.data.code === 2000) {
      return response.data.data ?? [];
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getReferenceSetNames = (referenceSets, value, valueDisplay) => {
  return value.map((id, index) => {
    const existedReferenceSet = referenceSets.find(
      (f) => `${f.id}` === `${id}`
    );
    if (existedReferenceSet) {
      return existedReferenceSet.name;
    }
    return valueDisplay[index];
  });
};

const getReferenceSetName = (referenceSets, value, valueDisplay) => {
  const existedReferenceSet = referenceSets.find(
    (f) => `${f.id}` === `${value}`
  );
  if (existedReferenceSet) {
    return existedReferenceSet.name;
  }
  return valueDisplay;
};

export const getReferenceSetDisplayValues = async (conditions) => {
  const existingReferenceSetCondition = conditions.some(
    (s) => s.tab === InputTab.ReferenceSet
  );
  if (existingReferenceSetCondition) {
    const referenceSets = await getReferenceSets();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.ReferenceSet) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getReferenceSetNames(
          referenceSets,
          value,
          value_display
        );
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getReferenceSetName(
        referenceSets,
        value,
        value_display
      );
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
