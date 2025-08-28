import React from "react";
import { Navigate } from "react-router-dom";

// configs
import { PATH_NAME } from "configs";
import { getAccessToken } from "services/localStorage";

const AuthGuard = ({ children }) => {
  const isAuth = getAccessToken();

  if (!isAuth) return <Navigate to={PATH_NAME.LOGIN} replace={true} />;

  return <>{children}</>;
};

export default AuthGuard;
