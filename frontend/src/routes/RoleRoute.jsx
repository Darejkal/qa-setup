import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

// configs
import { PATH_NAME } from "configs";

// selectors
import { roleSelector } from "stores/selectors/auth.selector";

const RoleRoute = ({ children, requireRoles = [] }) => {
  const navigate = useNavigate();
  const role = useSelector(roleSelector);

  useEffect(() => {
    if (!role || requireRoles.length === 0) return;

    const checkRole = requireRoles.includes(role);
    if (!checkRole) {
      navigate(PATH_NAME.ERROR_403);
    }
  }, [navigate, role, requireRoles]);

  return <>{children}</>;
};

export default RoleRoute;
