/* eslint-disable func-names */
import axios from "axios";
import { PATH_NAME } from "configs";
import { getConfig } from "helpers/string";
import { TOKEN_EXPIRED_CODE, TokenKey } from "configs/tokenKey";
import authService from "services/authService";
import {
  clearTokenAndLogOut,
  getAccessToken,
  getAppConfig,
  getRefeshToken,
  setSession,
} from "services/localStorage";

axios.interceptors.request.use((config) => {
  config.headers['ngrok-skip-browser-warning'] = 'true';
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const api = axios.create({
  baseURL: `${import.meta.env.IDENTITY_SERVER_BASE}/`,
  headers: {
    "Content-type": "application/json",
    'ngrok-skip-browser-warning':'true',
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

export const isTokenExpired = (response) => response && response.code === 4300;
export const refreshToken = () =>
  api
    .post(ENDPOINTS.AUTHENTICATION.REFRESH_TOKEN, {
      refresh_token: getRefeshToken(),
    })
    .then((response) => {
      if (response.data.code === 2000) {
        setSession(TokenKey.ACCESS_TOKEN, response.data.data.access_token);
        setSession(TokenKey.REFRESH_TOKEN, response.data.data.refresh_token);
        setSession(TokenKey.ENCODE_KEY, response.data.data.bta_token);

        window.location.reload();
      } else {
        authService.logOut();
        window.location.replace(PATH_NAME.LOGIN);
      }
    });

api.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

api.interceptors.response.use(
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

export const END_POINT = {
  APP_CONFIG: "/app_config",
  AUTHENTICATION: {
    LOGIN: "/auth/login",
    AUTH_TOKEN: "/auth/token",
    USER_PROFILE: "/user/profile",
  },
};

export const APP_CONFIG = getAppConfig();

export const ENDPOINTS = APP_CONFIG?.END_POINT
  ? JSON.parse(APP_CONFIG.END_POINT)
  : {};
