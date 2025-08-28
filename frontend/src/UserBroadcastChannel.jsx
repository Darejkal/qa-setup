import React from "react";
import { useEffect } from "react";

export const userBroadcastChannel = new BroadcastChannel("user_broadcast_channel");
export const LOGOUT_ACTION = "logout-action";
export const LOGIN_ACTION = "login-action";

const UserEvent = () => {
  useEffect(() => {
    userBroadcastChannel.onmessage = (event) => {
      if (event.data === LOGOUT_ACTION || event.data === LOGIN_ACTION) {
        window.location.reload();
      }
    };

    return () => {
      userBroadcastChannel.close();
    };
  }, []);
};

export default UserEvent;
