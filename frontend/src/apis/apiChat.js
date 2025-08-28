import axios from 'axios';
import { TOKEN_EXPIRED_CODE } from "configs/tokenKey";
import { getAccessToken, getAppConfig } from 'services/localStorage';
import { getConfig } from 'helpers/string';
import { refreshToken } from './apiConfig';

export const apiChat = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/`,
  headers: {
    'Content-type': 'application/json',
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

apiChat.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

apiChat.interceptors.response.use(function (response) {
  if (response.data.code === TOKEN_EXPIRED_CODE) {
    refreshToken();
  }
  return response;
}, function (error) {
  return Promise.reject(error);
});

export const apiText2SQL = axios.create({
  baseURL: `${import.meta.env.REACT_APP_TEXT_2_SQL}/`,
  headers: {
    'Content-type': 'application/json',
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

apiChat.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

export const apiStreamChat = axios.create({
  baseURL: `${import.meta.env.REACT_APP_STREAM_CHAT_API}/`,
  headers: {
    'Content-type': 'application/json',
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

apiStreamChat.interceptors.request.use(getConfig, function (error) {
  return Promise.reject(error);
});

apiStreamChat.interceptors.response.use(function (response) {
  if (response.data.code === TOKEN_EXPIRED_CODE) {
    refreshToken();
  }
  return response;
}, function (error) {
  return Promise.reject(error);
});

export const ENDPOINTS = {
  STREAM_CHAT: '/v1/stream/chat',
  TEXT2_SQL:"/v1/text2sql/stream/chat",
}

// export const APP_CONFIG = getAppConfig();
// export const ENDPOINTS = APP_CONFIG?.END_POINT ? JSON.parse(APP_CONFIG.END_POINT) : {};
