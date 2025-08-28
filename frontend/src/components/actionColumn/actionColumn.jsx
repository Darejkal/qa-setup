import * as React from "react";
import { ActionType } from "components/Dialog/constant.jsx";
import ActionCreate from "./actionCreate";
import ActionDetails from "./actionDetails";
import ActionDelete from "./actionDelete";

import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import ActionEdit from "./actionEdit";
import ActionRestore from "./actionRestore";
import ActionCopy from "./actionCopy";
// import { Restore } from "@mui/icons-material";

export default function ActionColumn(props) {
  const {
    title,
    confirmText,
    initData,
    action,
    type,
    disabled,
    roles,
    useAutoDialog = false,
  } = props;
  // const role = useSelector(roleSelector);
  const doAction = () => (disabled === true ? () => {} : action);
  // const hasRole = checkHasRole(roles, role);
  const component = React.useMemo(() => {
    // if (!hasRole) return null;
    switch (type) {
      case ActionType.Create:
        return (
          <ActionCreate
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      case ActionType.Details:
        return (
          <ActionDetails
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      case ActionType.Edit:
        return (
          <ActionEdit
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      case ActionType.Delete:
        return (
          <ActionDelete
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            confirmText={confirmText}
          />
        );
      case ActionType.Restore:
        return (
          <ActionRestore
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      case ActionType.Restore:
        return (
          <ActionRestore
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      case ActionType.Copy:
        return (
          <ActionCopy
            useAutoDialog={useAutoDialog}
            title={title}
            action={action}
            disabled={disabled}
            initData={initData}
          />
        );
      default:
        return null;
    }
  }, [type, action]);

  return (
    // Tooltip,
    <div>{component}</div>
  );
}
