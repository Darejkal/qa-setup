/* eslint-disable func-names */
import axios from "axios";
import { PATH_NAME } from "configs";
import { getConfig } from "helpers/string";
import { TOKEN_EXPIRED_CODE, TokenKey } from "configs/tokenKey";
import authService from "services/authService";
import { getAccessToken, getAppConfig, getRefeshToken, setSession, clearTokenAndLogOut } from "services/localStorage";

export const apiRequest = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_CASE}/`,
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
  CASE: {
    GENERAL: "/cases",
    CREATE: "/case/create",
    GET_ALL: "/case/getAll",
    EDIT: '/case/update',
    DELETE: '/case/delete',
    GET_BY_ID: "/case/getById",
    GET_CASE_TREE: 'cases/tree',
    GET_ALL_CASE_TREE: 'cases/tree/list',
    UPDATE_STATUS: '/cases/updateStatus',
  },
  CONTACT: {
    GET_ALL: "/contact/getall",
    CREATE: "/contact/create",
    UPDATE: "/contact/update",
    DELETE: "/contact/delete"
  },
  CONTENT_TYPE: {
    GENERAL: "/content-types",
  },
  CONTENT_TYPE_FIELDS: {
    GENERAL: "/content-types/fields",
  },
  CASE_TYPE: {
    SOURCE: '/case-types',
    CASE_FIELDS: '/case-types/fields',
    CASE_WORKFLOW_STATUS: '/case-types/workflow/status',
    CASE_WORKFLOW_DIRECTION: '/case-types/workflow/direction',
  },
  FIELD_VALUE: {
    SOURCE: '/field-values',
    FILTER: '/field-values/filter',
    GET_BY_CASE_ID: '/field-values/byCase',
  },
  CASE_COMMENTS: {
    SOURCE: '/case-comments',
  },
  ACTIVITIES: {
    SOURCE: '/case-activities',
    GET_CASE_ACTIVITIES_TIME: '/case-activities/time',
    GET_CASE_ACTIVITIES_EXPENSE: '/case-activities/expense',
    GET_ALL: '/case-activities/time-expense',
  },
  CASE_EVENT: {
    SOURCE: '/case-events',
  },
};
