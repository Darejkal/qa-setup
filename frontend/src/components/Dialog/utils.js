/* eslint-disable consistent-return */
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { ActionType } from "./constant.jsx";

const getTitle = (type, title = "") => {
  switch (type) {
    case ActionType.Details:
      return `${title} Details`;
    case ActionType.Create:
      return `Create New ${title}`;
    case ActionType.Edit:
      return `Edit ${title}`;
    case ActionType.None:
      return title;
    default:
      return "";
  }
};

const getTextBtnOk = (type) => {
  switch (type) {
    case ActionType.Create:
      return "Create";
    case ActionType.Edit:
      return "Save";
    case ActionType.Details:
      return "Ok";
    default:
      return "None";
  }
};

const getColor = (type) => {
  switch (type) {
    case ActionType.Create:
      return "primary";
    case ActionType.Edit:
      return "warning";
    default:
      return "primary";
  }
};

export const configs = (type = "", title = "", confirmText = "") => ({
  title: getTitle(type, title),
  confirmText: confirmText? confirmText : getTextBtnOk(type) ,
  colorOk: getColor(type),
});

const msgCreateSuccess = (title = "") => `Create ${title} Success.`;
const msgEditSuccess = (title = "") => `Edit ${title} Success.`;
const msgDeleteSuccess = (title = "") => `Delete ${title} Successfully`;

export const NotificationSuccess = (message = "") => ({
  key: "1",
  message,
  variant: "success",
});
export const NotificationError = (message = "") => ({
  key: "1",
  message,
  variant: "error",
});

export const Message = {
  Success: {
    Show: (message = "Successfully!") =>
      enqueueSnackbarAction(NotificationSuccess(message)),
    Create: (title = "") =>
      enqueueSnackbarAction(NotificationSuccess(msgCreateSuccess(title))),
    Edit: (title = "") =>
      enqueueSnackbarAction(NotificationSuccess(msgEditSuccess(title))),
    Delete: (title = "") =>
      enqueueSnackbarAction(NotificationSuccess(msgDeleteSuccess(title))),
  },
  Error: {
    Show: (errorMessage = "Error!") => {
      if (errorMessage !== "Error!") {
        return enqueueSnackbarAction(NotificationError(errorMessage));
      }
    },
    Create: (errorMessage = "") =>
      enqueueSnackbarAction(NotificationError(errorMessage)),
    Edit: (errorMessage = "") =>
      enqueueSnackbarAction(NotificationError(errorMessage)),
    Delete: (errorMessage = "") =>
      enqueueSnackbarAction(NotificationError(errorMessage)),
    Search: (errorMessage = "") =>
      enqueueSnackbarAction(NotificationError(errorMessage)),
  },
};
