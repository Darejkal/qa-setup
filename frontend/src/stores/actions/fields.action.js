import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import logsServices from "services/logsServices";

export const FIELDS_ACTION = {
  SET_FIELDS: "FIELDS.SET_FIELDS",
  RET_FIELDS: "FIELDS.RET_FIELDS",
};

export const getFieldsWithLogSourceTypes = (types) => (dispatch) => {
  const params = { ids: types };
  logsServices
    .getFieldsWithLogSourceTypes(params)
    .then((response) => {
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const list = Object.keys(data);
        const listSelect = [];
        for (const element of list) {
          if (data[element].isEnable) {
            listSelect.push({
              value: element,
              label: element,
              type: data[element].type,
              operators: data[element].operators,
            });
          }
        }
        dispatch({
          type: FIELDS_ACTION.SET_FIELDS,
          payload: listSelect,
        });
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }
    })
    .catch((err) => {
      console.error(err);
    });
};

export const resetFieldsWithLogSourceType = () => (dispatch) => {
  dispatch({
    type: FIELDS_ACTION.RET_FIELDS,
  });
};

export const getFieldsWithLogSourceTypesForIncident = (types) => (dispatch) => {
  const params = { ids: types };
  logsServices
    .getFieldsWithLogSourceTypes(params)
    .then((response) => {
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const list = Object.keys(data);
        const listSelect = [];
        for (const element of list) {
          if (data[element].isEnable === true || data[element].isIgnore === true) {
            listSelect.push({
              value: element,
              label: element,
              type: data[element].type,
              operators: data[element].operators,
            });
          }
        }
        dispatch({
          type: FIELDS_ACTION.SET_FIELDS,
          payload: listSelect,
        });
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }
    })
    .catch((err) => {
      console.error(err);
    });
};
