/* eslint-disable func-names */
import axios from "axios";
import { PATH_NAME } from "configs";
import { getConfig } from "helpers/string";
import { TOKEN_EXPIRED_CODE, TokenKey } from "configs/tokenKey";
import authService from "services/authService";
import { getAccessToken, getAppConfig, getRefeshToken, setSession, clearTokenAndLogOut } from "services/localStorage";

export const apiRequest = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_FILE_STORAGE}/`,
  headers: {
    "Content-type": "application/json",
    Authorization: `Bearer ${getAccessToken()}`,
  },
});
export const apiUploadRequest = axios.create({
    baseURL: `${import.meta.env.REACT_APP_API_FILE_STORAGE}/`,
    headers: {
      "Content-type": "multipart/form-data",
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

export const APP_CONFIG = getAppConfig();

export const ENDPOINTS = {
  FILE: {
    UPLOAD: "/filestorage/uploads",
    GET_BY_CASE_ID: "/filestorage/getCaseAttachmentByCaseId",
    DELETE: "/filestorage/delete",
  },
};
