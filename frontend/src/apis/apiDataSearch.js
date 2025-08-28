import axios from "axios";
import { getConfig } from "helpers/string";
import { refreshToken } from "./apiConfig";
import { getAccessToken, getAppConfig } from "../services/localStorage";
import { TOKEN_EXPIRED_CODE } from "configs/tokenKey";

export const apiDataSearch = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/`,
  headers: {
    "Content-type": "application/json",
    Authorization: `Bearer ${getAccessToken()}`,
  },
});
apiDataSearch.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

apiDataSearch.interceptors.response.use(
  function (response) {
    if (response.data.code === TOKEN_EXPIRED_CODE) {
      refreshToken();
    }
    return response;
  },
  function (error) {
    return Promise.reject(error);
  }
);

export const APP_CONFIG = getAppConfig();
export const ENDPOINTS = APP_CONFIG?.END_POINT
  ? JSON.parse(APP_CONFIG.END_POINT)
  : {};
