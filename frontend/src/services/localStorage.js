import { TokenKey } from "configs/tokenKey";
import { PATH_NAME } from "configs";

export const getAccessToken = () => localStorage.getItem(TokenKey.ACCESS_TOKEN);
export const getRefeshToken = () => localStorage.getItem(TokenKey.REFRESH_TOKEN);
export const getEncodeKey = () => localStorage.getItem(TokenKey.ENCODE_KEY) ?? import.meta.env.REACT_APP_ENCODE_KEY ?? "";

export const setSession = (key, accessToken) => {
  localStorage.setItem(key, accessToken);
};
export const getSession = (key) => {
  localStorage.getItem(key);
};

export const setUser = (user, userData) => {
  localStorage.setItem(user, JSON.stringify(userData));
};

export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const setAppConfig = (AppConfig, data) => {
  localStorage.setItem(AppConfig, JSON.stringify(data));
};

export const getAppConfig = () => {
  const AppConfig = localStorage.getItem("appConfig");
  return AppConfig ? JSON.parse(AppConfig) : null;
};

export const setDisplayFieldForLogType = (type, fieldDisplay) => {
  localStorage.setItem(type, JSON.stringify(fieldDisplay));
};
export const removeDisplayFieldForLogType = (type) => {
  localStorage.removeItem(type);
};
export const getDisplayFieldForLogType = (fieldDisplay) => {
  const field = localStorage.getItem(fieldDisplay);
  return field ? JSON.parse(field) : null;
};
export const clearTokenAndLogOut = () => {
  localStorage.clear();
  setTimeout(() => {
    window.location.replace(PATH_NAME.LOGIN);
  }, 500);
}
