export const getValue = (obj, key) => obj[key] || "";
export const getMapData = (data, key = "id", valueAtt = "name") =>
  [...data].reduce(
    (result, current) => ({ ...result, [current[key]]: current[valueAtt] }),
    {}
  );
