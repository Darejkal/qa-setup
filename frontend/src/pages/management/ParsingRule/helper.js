export const isShowPropertyConfiguration = (logSourceType, property) => {
  if (!logSourceType.is_preprocessor) {
    return true;
  }
  if (!!logSourceType.is_preprocessor && property?.is_enable) {
    return true;
  }
  return false;
};

export const convertSpaceTabToST = (value) => {
  if (!value || value === "" || value === null) return value;
  return value.toString().replaceAll(" ", "\\s").replaceAll("\t", "\\t");
};
export const convertSTToSpaceTab = (value) => {
  if (!value || value === "" || value === null) return value;
  return value.toString().replaceAll("\\s", " ").replaceAll("\\t", "\t");
};

export const mergeArrayByKey = (array1, array2, key) => {
  const map = new Map(array2.map((item) => [item[key], item]));

  const filteredArray1 = array1.filter((item) => !map.has(item[key]));
  const merged = [...array2, ...filteredArray1];

  return merged;
};

export const addIsEnableKey = (listProperties) => {
  listProperties.map((item) => {
    if (item.id) {
      item.is_enable = true;
    } else {
      item.is_enable = false;
    }
    return item;
  });
  return listProperties;
};

export const htmlDecode = (input) => {
  if (input === null) return "";
  const doc = new DOMParser().parseFromString(input, "text/html");
  const res = doc.documentElement.textContent;
  if (res === null) {
    return "";
  }
  return res;
};

export const checkHasRole = (roles, role) => !(role && roles && roles.length > 0 && !roles.includes(role));
