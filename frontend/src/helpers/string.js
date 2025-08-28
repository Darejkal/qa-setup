import { TIME_UNIT_WITH_LASTN_TIME } from "configs/commonConfigs";

import CryptoJS from "crypto-js";
import authService from "services/authService";
import { getEncodeKey } from "services/localStorage";
import { TIME_OUT_CONFIG } from "./constant";
import { RegUtil } from "./RegUtils";

const encrypt = (msg, key) => CryptoJS.AES.encrypt(msg, key).toString();
const decrypt = (encryptMsg, key) => CryptoJS.AES.decrypt(encryptMsg, key).toString(CryptoJS.enc.Utf8);

let timeout = null;

const getConfig = (config) => {
  if (timeout !== null) {
    clearTimeout(timeout);
  }
  timeout = setTimeout(() => {
    authService.logOut();
    window.location.reload();
  }, TIME_OUT_CONFIG);
  // const excludeEncodeAPIs = ["/custom_script/upload", "/custom_script/update"];
  const hasShowDebug = import.meta.env.REACT_APP_HAS_SHOW_DEBUG === "true";
  if (hasShowDebug) console.info("API URL: ", config.url);
  // if (
  //   getEncodeKey() &&
  //   config.data &&
  //   !excludeEncodeAPIs.find((api) => config.url.toString().includes(api))
  // ) {
  //   if (hasShowDebug) console.info("BODY: ", config.data);
  //   config.data = {
  //     data: encrypt(JSON.stringify(config.data), getEncodeKey()),
  //   };
  // }
  return config;
};

function getVal(value, returnDefault = "N/A") {
  if (value === null) {
    return returnDefault;
  }
  return value;
}
function capitalizeText(text) {
  if (text === null || text === "") {
    return;
  }
  const capitalizeText = text.split(" ").map((word) => word.charAt(0).toUpperCase() + word.slice(1));
  // eslint-disable-next-line consistent-return
  return capitalizeText.join(" ");
}
function htmlDecode(input) {
  if (!input) return "";
  const doc = new DOMParser().parseFromString(input, "text/html");
  const res = doc.documentElement.textContent;
  if (res === null) {
    return "";
  }
  return res;
}

const spacePascalCase = (item) => {
  return "";
};

function regexEmail(value) {
  const EMAIL_REGEX = /^[a-zA-Z][\w-.]+[a-zA-Z0-9]@([\w-]+\.)+\w{2,4}$/;
  return EMAIL_REGEX.test(value);
}
function regexPhoneNumber(value) {
  const PHONE_NUMBER_REGEX = /^[+(\s\-/\d)]{5,16}$/;
  return PHONE_NUMBER_REGEX.test(value)
}

function isIpType(ip) {
  return (
    /^(?:(?:^|\.)(?:2(?:5[0-5]|[0-4]\d)|1?\d?\d)){4}$/.test(ip) ||
    /^(?:(?:^|\.)(?:2(?:5[0-5]|[0-4]\d)|1?\d?\d)){4}\/\d{1,3}$/.test(ip) ||
    /^(?:(?:^|\.)(?:2(?:5[0-5]|[0-4]\d)|1?\d?\d)){4}-\d{1,3}$/.test(ip)
  );
}

function isIpAddress(ip) {
  return ip !== "0.0.0.0" && ip !== "255.255.255.255" && /^(?:(?:^|\.)(?:2(?:5[0-5]|[0-4]\d)|1?\d?\d)){4}$/.test(ip);
}

function isSHA256(sha256) {
  return /^[a-fA-F0-9]{64}$/.test(sha256);
}

function isEmail(email) {
  return RegUtil.EMAIL.test(email);
}

function isIpNetmask(ip) {
  if (isIpType(ip) && ip.includes("/")) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_, mask] = ip.split("/");
    return Number(mask) > 0 && Number(mask) < 32;
  }
  return false;
}

function isNetworkRange(ip) {
  if (isIpType(ip) && ip.includes("-")) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [nIp, range] = ip.split("-");
    const arr = nIp.split(".");
    return Number(range) >= Number(arr[3]) && Number(range) < 256;
  }
  return false;
}

const isIp = (ip = "") => isIpAddress(ip) || isIpNetmask(ip) || isNetworkRange(ip);

function generateRandomString(length) {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let randomString = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    randomString += characters.charAt(randomIndex);
  }
  return randomString;
}
function changeTimeUnitToLabel(value) {
  const time = TIME_UNIT_WITH_LASTN_TIME.find((item) => Number(item.value) === Number(value));
  return time ? time.label : TIME_UNIT_WITH_LASTN_TIME[0].label;
}

function isValidURL(url) {
  const urlRegex1 = /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,})/g;
  const urlRegex2 = /^(www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,})/g;
  const urlRegex3 = /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,})/g;
  const urlRegex4 = /^(www\.[a-zA-Z0-9]+\.[^\s]{2,})/g;
  return [urlRegex1.test(url), urlRegex2.test(url), urlRegex3.test(url), urlRegex4.test(url)].some((f) => f === true);
}

function isValidUTC(utc) {
  const splitedUTC = utc.split("T");
  if (splitedUTC.length < 2) return false;
  const firstPart = splitedUTC[0];
  const lastPart = splitedUTC[1];
  const firstRegex = /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[1-2]\d|3[0-1])$/g;
  const lastRegex = /^(?:[0-1]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3}|)(?:Z|(?:[+-])(?:\d{2}):?(?:\d{2}))$/g;
  return [firstRegex.test(firstPart), lastRegex.test(lastPart)].every((f) => f === true);
}

const isMacAddress = (addr) => /^([0-9A-Fa-f]{2}:){5}([0-9A-Fa-f]{2})$/.test(addr);

const combineText = (...arr) => (arr && arr.length > 0 && arr.map((x) => (x || "").toString()).join("-")) || "empty";
const AND = (...args) => [...args].every((x) => x === true);
const OR = (...args) => [...args].includes(true);

function guidGenerator() {
  const S4 = function () {
    // eslint-disable-next-line no-bitwise
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  };

  return `${S4()}${S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
}

export {
  getVal,
  capitalizeText,
  htmlDecode,
  regexEmail,
  regexPhoneNumber,
  isIp,
  isSHA256,
  isNetworkRange,
  isIpNetmask,
  isIpAddress,
  spacePascalCase,
  generateRandomString,
  changeTimeUnitToLabel,
  isValidURL,
  combineText,
  AND,
  OR,
  isValidUTC,
  encrypt,
  decrypt,
  getConfig,
  isMacAddress,
  guidGenerator,
  isEmail,
};
