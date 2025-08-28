import React, { Fragment, useState } from "react";

import authService from "services/authService";
import { setSession, setUser } from "services/localStorage";
import { USER_ROLE } from "configs/userRole";
import { useDispatch } from "react-redux";
import { login } from "stores/actions/auth.action";
import { TokenKey } from "configs/tokenKey";
import { Message } from "components/Dialog/utils.js";
import { useLocation } from "react-router-dom";
import roleServices from "services/rolesService";
const Authcallback = () => {
  const dispatch = useDispatch();

  const { search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const authCode = searchParams.get("code");
  authService.authoriseUser(authCode).then((res) => {
    const accessToken = res.data.access_token;
    setSession(TokenKey.ACCESS_TOKEN, accessToken);
    setSession(TokenKey.REFRESH_TOKEN, res.data.refresh_token);
    const getListPermission = async (userId) => {
      const res = await roleServices.getListRolePermissionByUserID(userId, accessToken);
      return res;
    };
    authService.getUserProfile(accessToken).then(async (res) => {
      const user = JSON.stringify({
        username: res.data.username,
        email: res.data.email_address, 
        roleUser: "admin",
        id: res.data.user_id,
        is_super_admin: res.data.is_super_admin,
        company: res.data.company,
        subscription: res.data?.subscription,
        permission: await getListPermission(res.data.user_id) || [],
      });
      setUser("user", user);
      dispatch(login(res.data.username, USER_ROLE.ADMINISTRATOR));
      dispatch(Message.Success.Show("Login Success."));
    });
  });
};

export default Authcallback;
