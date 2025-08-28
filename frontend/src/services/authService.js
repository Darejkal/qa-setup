import { api, END_POINT, ENDPOINTS } from "../apis";
import { TokenKey } from "../configs/tokenKey";
import { getAccessToken, setSession } from "./localStorage";
import { STORAGE_KEY_VERIFIER } from "pages/Login/constant";

class AuthService {
  authoriseUser = (code = null) => {
    const code_verifier = localStorage.getItem(STORAGE_KEY_VERIFIER);
    const payload = {
      code,
      code_verifier,
      client_id: import.meta.env.CLIENT_ID,
      grant_type: 'authorization_code',
    };
    return api.post(END_POINT.AUTHENTICATION.AUTH_TOKEN, payload, {
      withCredentials: false,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      }
    });
  }
  getUserProfile = (token = null) => {
    return api.get(END_POINT.AUTHENTICATION.USER_PROFILE, {
      headers: {
        Authorization: `Bearer ${token || getAccessToken()}`,
      },
    });
  }
  handleAuthentication = () => {
    const accessToken = getAccessToken();
    if (!accessToken || !this.isValidToken(accessToken)) return;
    setSession(TokenKey.ACCESS_TOKEN, accessToken);
  };

  loginWithRole = (params) => {
    return apiRequest.post(END_POINT.AUTHENTICATION.LOGIN, params);
  };

  loginWithToken = async () => {
    return {
      user: "tonynguyen",
    };
  };

  logOut = () => {
    try {
      apiRequest.post(ENDPOINTS.AUTHENTICATION.LOGOUT, {
        token: getAccessToken(),
      });
    } catch (error) {
      //
    } finally {
      localStorage.clear();
    }
  };

  isAuthenticated = () => !!getAccessToken();

  isValidToken = (accessToken) => {
    const expireTime = 1606275140.897;
    if (!accessToken) return false;

    const currentTime = Date.now() / 1000;

    return expireTime < currentTime;
  };
}

const authService = new AuthService();

export default authService;
