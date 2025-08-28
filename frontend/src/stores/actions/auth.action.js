import { IAuthActionTypes } from "stores/models/IAuthState";
import authService from "services/authService";
import { LOGIN_ACTION, LOGOUT_ACTION, userBroadcastChannel } from "../../UserBroadcastChannel";

export const login = (username, roleUser) => (dispatch) => {
  dispatch({ type: IAuthActionTypes.LOGIN_REQUEST });
  dispatch({
    type: IAuthActionTypes.LOGIN_SUCCESS,
    payload: { user: username, role: roleUser },
  });
  userBroadcastChannel.postMessage(LOGIN_ACTION);
  window.location.reload();
};

export const logout = () => (dispatch) => {
  authService.logOut();
  dispatch({ type: IAuthActionTypes.LOGOUT });
  userBroadcastChannel.postMessage(LOGOUT_ACTION);
  window.location.reload();
};

export const setUserData = (user, role) => (dispatch) => {
  dispatch({
    type: IAuthActionTypes.SILENT_LOGIN,
    payload: { user, role },
  });
};
