import axios from "axios";
import { getConfig } from "helpers/string";
import { refreshToken } from "./apiConfig";
import { clearTokenAndLogOut, getAccessToken, getAppConfig } from "../services/localStorage";
import { TOKEN_EXPIRED_CODE } from "configs/tokenKey";

export const apiLicense = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_LICENSE_URL}/`,
  withCredentials: false,
  headers: {
    "Content-type": "application/json",
    "x-api-key": `my-api-key-1`,
  },
});
apiLicense.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

apiLicense.interceptors.response.use(
  function (response) {
    if (response.data.code === TOKEN_EXPIRED_CODE) {
      refreshToken();
    }
    return response;
  },
  function (error) {
    if (error.status === 401) {
      clearTokenAndLogOut();
    }
    return Promise.reject(error);
  }
);

export const APP_CONFIG = getAppConfig();
export const ENDPOINTS = APP_CONFIG?.END_POINT ? JSON.parse(APP_CONFIG.END_POINT) : {};
