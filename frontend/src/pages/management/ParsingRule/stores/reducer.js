import { DIALOG_PARSER } from "configs/index";
import { IParserActionTypes } from "./interface";

function htmlDecode(input) {
  const doc = new DOMParser().parseFromString(input, "text/html");
  return doc.documentElement.textContent;
}

const initialState = {
  isLoading: false,
  dialog: {
    type: DIALOG_PARSER.LIST_LOG_SOURCE_TYPE,
    isShow: false,
    content: "",
  },
  notifications: {},
  logSourceType: {
    id: null,
    assets_id: 0,
    machine_type_id: 0,
    customer_id: null,
    is_preprocessor: 0,
    name: "",
    payload_regex: "",
    properties: [],
    properties_delete: [],
    logSourceType: "",
  },
  showListRules: true,
  logPreview: [],
  rawLog: "",
  parsStatus: false,
  validateData: {
    logSourceType: null,
    rawLog: "",
  },
};

const initialAction = {
  type: "",
  payload: "",
};

const reducer = (state = initialState, { type, payload } = initialAction) => {
  switch (type) {
    case IParserActionTypes.SET_LOADING:
      return {
        ...state,
        isLoading: payload,
      };

    case IParserActionTypes.SET_DIALOG:
      return {
        ...state,
        dialog: {
          type: payload.dialog.type,
          isShow: payload.dialog.isShow,
          content: payload.dialog.content,
        },
      };

    case IParserActionTypes.SET_LOG_SOURCE_TYPE:
      const { payload_regex, properties, is_preprocessor, properties_delete, dataLogActivity, ...restData } = payload;
      const nextData = {
        payload_regex: payload_regex ? htmlDecode(payload_regex) : payload_regex,
        properties: !properties ? [] : properties,
        is_preprocessor: !is_preprocessor ? 0 : is_preprocessor,
        properties_delete: !properties_delete ? [] : properties_delete,
        dataLogActivity: !dataLogActivity
          ? {
              name: [],
              values: [],
            }
          : dataLogActivity,
        ...restData,
      };
      return {
        ...state,
        logSourceType: nextData,
        rawLog: nextData.logSourceType,
      };
    case IParserActionTypes.SET_RAWLOG:
      return {
        ...state,
        rawLog: payload,
        logSourceType: { ...state.logSourceType, logSourceType: payload },
      };
    case IParserActionTypes.SET_PARSSTATUS:
      return {
        ...state,
        parsStatus: payload,
      };

    case IParserActionTypes.SET_SHOWLISTRULES:
      return {
        ...state,
        showListRules: payload,
      };

    case IParserActionTypes.SET_VALIDATE_DATA:
      return {
        ...state,
        validateData: payload,
      };

    case IParserActionTypes.RESET_VALIDATE_DATA:
      return {
        ...state,
        validateData: initialState.validateData,
      };

    default:
      return state;
  }
};

export default reducer;
