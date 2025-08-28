export const TIME_ZONE = "time_zone";

export const setTimezone = (timeZone) => {
  localStorage.setItem(TIME_ZONE, timeZone);
};

export const getTimezone = () => {
  return "Asia/Ho_Chi_Minh";
};
