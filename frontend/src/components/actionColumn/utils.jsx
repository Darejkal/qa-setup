export const getKeys = (defaultValue) =>
  Object.keys(defaultValue).filter((key) => key !== "id");
export function getValue(obj, key) {
  return obj[key] || "";
}
export const getLabel = (s) => capFirstChar(addSpaceBeweenChar(s));
