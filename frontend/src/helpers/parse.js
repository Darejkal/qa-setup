export const isParserArray = (array) => {
  let result = false;
  if (array) {
    try {
      const pass = JSON.parse(array);
      if (Array.isArray(pass)) {
        result = true;
      }
    } catch (error) {
      result = false;
    }
  }
  return result;
};

export const parserArray = (log) => {
  if (log) {
    try {
      const pass = JSON.parse(log);
      if (Array.isArray(pass)) {
        return pass;
      }
    } catch (error) {
      return [];
    }
  }
  return [];
};
