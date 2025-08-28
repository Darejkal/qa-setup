import { getAssetDisplayValues } from "./assetNames";
import { getCustomerGroupDisplayValues } from "./customerGroupNames";
import { getCustomerMachineDisplayValues } from "./customerMachineNames";
import { getCustomerDisplayValues } from "./customerNames";
import { getMachineTypeDisplayValues } from "./machineTypeNames";
import { getNetworkRangeDisplayValues } from "./networkRangeNames";
import { getReferenceSetDisplayValues } from "./referenceSetNames";

export const getDisplayValues = async (conditions) => {
  let nextConditions = [...conditions];
  nextConditions = await getCustomerDisplayValues(nextConditions);
  nextConditions = await getCustomerGroupDisplayValues(nextConditions);
  nextConditions = await getCustomerMachineDisplayValues(nextConditions);
  nextConditions = await getMachineTypeDisplayValues(nextConditions);
  nextConditions = await getReferenceSetDisplayValues(nextConditions);
  nextConditions = await getNetworkRangeDisplayValues(nextConditions);
  nextConditions = await getAssetDisplayValues(nextConditions);

  return nextConditions;
};
