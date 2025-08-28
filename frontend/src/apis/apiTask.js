/* eslint-disable func-names */
import axios from "axios";
import { PATH_NAME } from "configs";
import { getConfig } from "helpers/string";
import { TOKEN_EXPIRED_CODE, TokenKey } from "configs/tokenKey";
import authService from "services/authService";
import { clearTokenAndLogOut, getAccessToken, getAppConfig, getRefeshToken, setSession } from "services/localStorage";

export const apiRequest = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_USER}/`,

  headers: {
    "Content-type": "application/json",
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

export const isTokenExpired = (response) => response && response.code === 4300;
export const refreshToken = () =>
  apiRequest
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

apiRequest.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

apiRequest.interceptors.response.use(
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

export const apiRequestAsset = axios.create({
  baseURL: `${import.meta.env.REACT_APP_ASSET_URL}/`,
  headers: {
    "Content-type": "application/json",
  },
});
export const END_POINT = {
  APP_CONFIG: "/app_config",
  AUTHENTICATION: {
    LOGIN: "/auth/login",
  },
};

export const APP_CONFIG = getAppConfig();

export const ENDPOINTS = {
  TASK: {
    SOURCE: '/api/task',
    GET_ALL: '/api/task/search',
  },
  KNOWLEDGE_BASE: {
    SOURCE: '/api/kb',
    GET_ALL: '/api/kb/search',
  },
  ROLES: {
    SOURCE: '/api/roles',
  },
  PERMISSIONS: {
    SOURCE: '/api/roles/permissions',
  },
  USER_ROLE: {
    SOURCE: '/api/roles/users',
  }
};
