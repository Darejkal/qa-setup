/* eslint-disable func-names */
import axios from "axios";
import { PATH_NAME } from "configs";
import { getConfig } from "helpers/string";
import { TOKEN_EXPIRED_CODE, TokenKey } from "configs/tokenKey";
import authService from "services/authService";
import {
  getAccessToken,
  getAppConfig,
  getRefeshToken,
  setSession,
} from "services/localStorage";

export const apiRequest = axios.create({
  baseURL: `${import.meta.env.REACT_APP_FILE_API_URL}/`,
  headers: {
    "Content-type": "application/json",
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

export const apiUpload = axios.create({
  baseURL: `${import.meta.env.REACT_APP_FILE_API_URL}/`,
  headers: {
    "Content-type": "multipart/form-data",
    Authorization: `${getAccessToken()}`,
  },
});

export const apiIndexing = axios.create({
  baseURL: `${import.meta.env.REACT_APP_INDEXING_API_URL}/`,
  headers: {
    "Content-type": "application/json",
    Authorization: `${getAccessToken()}`,
  },
});
export const apiHistory = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_USER}/`,
  headers: {
    "Content-type": "application/json",
    Authorization: `Bearer ${getAccessToken()}`,
  },
});
export const apiGenerateQuestion = axios.create({
  baseURL: `${import.meta.env.REACT_APP_GENERATE_QUESTION}/`,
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
    return Promise.reject(error);
  }
);

export const END_POINT = {
  LIST: '/list',
  LIST_AUTH: '/api/user-files-history/search',
  UPLOAD: '/v2/upload', 
  UPLOAD_AUTH: '/api/user-files-history',
  DELETE: '/v2/delete',
  DELETE_AUTH: '/api/user-files-history',
  TASK_STATUS: '/v2/task',
  INDEXING: '/v1/index',
  STATUS_INDEXING: '/v1/tasks',
};

