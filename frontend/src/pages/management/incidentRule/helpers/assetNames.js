import { InputTab } from "components/input/Object/constants";
import CustomerServices from "services/customerServices";

const getAssets = async () => {
  try {
    const response = await CustomerServices.getCustomerAsset();
    if (response.data.code === 2000) {
      return response.data.data.filter((e) => e.Assets_Customer.length > 0);
    }
    return [];
  } catch (error) {
    return [];
  }
};

const getAssetNames = (assets, value, valueDisplay) => {
  let assetCustomers = [];
  assets.forEach((cm) => {
    assetCustomers = [...assetCustomers, ...(cm.Assets_Customer ?? [])];
  });
  return value.map((id, index) => {
    const existedAsset = assetCustomers.find((f) => `${f.id}` === `${id}`);
    if (existedAsset) {
      return existedAsset.given_name;
    }
    return valueDisplay[index];
  });
};

const getAssetName = (assets, value, valueDisplay) => {
  let assetCustomers = [];
  assets.forEach((cm) => {
    assetCustomers = [...assetCustomers, ...(cm.Assets_Customer ?? [])];
  });
  const existedAsset = assetCustomers.find((f) => `${f.id}` === `${value}`);
  if (existedAsset) {
    return existedAsset.given_name;
  }
  return valueDisplay;
};

export const getAssetDisplayValues = async (conditions) => {
  const existingAssetCondition = conditions.some(
    (s) => s.tab === InputTab.Asset
  );
  if (existingAssetCondition) {
    const assets = await getAssets();
    return conditions.map((condition) => {
      if (condition.tab !== InputTab.Asset) return condition;
      const { value, value_display, ...restCondition } = condition;
      if (value === undefined || value === null) return condition;
      if (Array.isArray(value)) {
        const correctedNames = getAssetNames(assets, value, value_display);
        return { ...restCondition, value, value_display: correctedNames };
      }
      const correctedNames = getAssetName(assets, value, value_display);
      return { ...restCondition, value, value_display: correctedNames };
    });
  }
  return conditions;
};
