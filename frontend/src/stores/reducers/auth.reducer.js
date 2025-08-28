import { IAuthActionTypes } from "stores/models/IAuthState";

const initialState = {
  user: null,
  role: null,
  password: null,
};

const initialAction = {
  type: "",
  payload: {
    user: null,
    role: null,
    password: null,
  },
};

const reducer = (state = initialState, { type, payload } = initialAction) => {
  switch (type) {
    case IAuthActionTypes.LOGIN_SUCCESS:
    case IAuthActionTypes.SILENT_LOGIN:
      return {
        ...state,
        user: payload.user,
        role: payload.role,
      };
    case IAuthActionTypes.LOGIN_FAILURE:
      return {
        ...state,
        user: null,
      };
    case IAuthActionTypes.LOGOUT:
      return {
        ...state,
        user: null,
        role: null,
        password: null,
      };
    default:
      return state;
  }
};

export default reducer;
