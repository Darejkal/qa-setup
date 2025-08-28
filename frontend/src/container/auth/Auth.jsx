import React, { useEffect, FC } from "react";
import { useDispatch } from "react-redux";

// services
import authService from "services/authService";
import { getUser } from "services/localStorage";

// actions
import { setUserData } from "stores/actions/auth.action";

const Auth = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    function initAuth() {
      authService.handleAuthentication();

      if (authService.isAuthenticated()) {
        const user = getUser();
        const parseUser = JSON.parse(user);
        dispatch(setUserData(parseUser.username, parseUser.roleUser));
      }
    }
    initAuth();
  }, [dispatch]);

  return <>{children}</>;
};

export default Auth;
