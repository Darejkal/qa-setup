import { FIELDS_ACTION } from "stores/actions/fields.action";

const initialState = {
  fields: [],
};

const initialAction = {
  type: "",
  payload: [],
};

const reducer = (state = initialState, { type, payload } = initialAction) => {
  switch (type) {
    case FIELDS_ACTION.SET_FIELDS:
      return {
        ...state,
        fields: payload,
      };

    case FIELDS_ACTION.RET_FIELDS:
      return {
        ...state,
        fields: [],
      };

    default:
      return state;
  }
};

export default reducer;
