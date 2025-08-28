import { IParserActionTypes } from "./interface";

export const setLoading = (isLoading) => async (dispatch) => {
  dispatch({
    type: IParserActionTypes.SET_LOADING,
    payload: isLoading,
  });
};

export const setOpenDialogByType =
  (isShow, type, content = "") =>
  async (dispatch) =>
    dispatch({
      type: IParserActionTypes.SET_DIALOG,
      payload: {
        dialog: {
          type,
          isShow,
          content,
        },
      },
    });

export const setLogSourceType = (logSourceType) => async (dispatch) =>
  dispatch({
    type: IParserActionTypes.SET_LOG_SOURCE_TYPE,
    payload: logSourceType,
  });

export const setRawLog = (rawLog) => async (dispatch) =>
  dispatch({
    type: IParserActionTypes.SET_RAWLOG,
    payload: rawLog,
  });

export const setParsStatus = (parsStatus) => async (dispatch) =>
  dispatch({
    type: IParserActionTypes.SET_PARSSTATUS,
    payload: parsStatus,
  });

export const setShowListRules = (showListRules) => async (dispatch) =>
  dispatch({
    type: IParserActionTypes.SET_SHOWLISTRULES,
    payload: showListRules,
  });

export const setValidateData = (logSourceType, rawLog) => async (dispatch) => {
  dispatch({
    type: IParserActionTypes.SET_VALIDATE_DATA,
    payload: { logSourceType, rawLog },
  });
};
export const resetValidateData = () => async (dispatch) => {
  dispatch({
    type: IParserActionTypes.RESET_VALIDATE_DATA,
  });
};
