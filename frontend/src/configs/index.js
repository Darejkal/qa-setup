import { PATH_NAME } from "./pathName";
import { USER_ROLE } from "./userRole";
import { DRAWER_MENU_LABEL } from "./drawerMenu";
import { DIALOG_PARSER } from "./dialogName";
import {
  STATUS_TYPE,
  ORIGIN_TYPE,
  SEVERITY_TYPE,
  RULE_TYPE,
  TYPE_OPERATOR,
  FORMAT_TIME,
  FORMAT_DATE,
} from "./commonConfigs";

export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
};

export const LANGUAGE = {
  ENGLISH: "en",
  KOREAN: "kr",
};

const appVersion = APP_VERSION;

const VERSION_PROJECT = {
  // eslint-disable-next-line global-require
  version: appVersion,
};

export {
  DIALOG_PARSER,
  PATH_NAME,
  USER_ROLE,
  DRAWER_MENU_LABEL,
  VERSION_PROJECT,
  STATUS_TYPE,
  ORIGIN_TYPE,
  SEVERITY_TYPE,
  RULE_TYPE,
  TYPE_OPERATOR,
  FORMAT_TIME,
  FORMAT_DATE,
};
