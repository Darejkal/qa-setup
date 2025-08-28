import React from "react";
import { Navigate } from "react-router-dom";
// configs
import { PATH_NAME, USER_ROLE } from "configs";


import User from "pages/cmp/user";
import Contacts from "pages/cmp/contacts";
// import Tasks from "pages/cmp/tasks";
import Report from "pages/cmp/report";
// import Settings from "pages/cmp/settings";
import Chat from "pages/Chat";
import Chat2 from "pages/Chat2";
import ChatOPENAI from "pages/ChatOpenAI";
import FileUpload from "pages/file-upload";
// import ContactEdit from 'pages/contact/contact-edit';
import Comments from 'pages/workspace/components/comment'
import TaskDetail from 'pages/Tasks/Detail';
import Tasks from 'pages/Tasks';
import SettingChat from "pages/settingChat";

const List = [
  // DASHBOARD
  {
    exact: true,
    path: "/",
    // TODO: Change it back to PATH_NAME.DASHBOARD later
    component: () => <Navigate to={PATH_NAME.CHAT} replace={true} />,
  },
  // {
  //   exact: true,
  //   path: PATH_NAME.TASKS,
  //   component: Tasks,
  // },
  {
    exact: true,
    path: PATH_NAME.TASK_DETAIL,
    component: TaskDetail,
  },
  {
    exact: true,
    path: PATH_NAME.CHAT,
    component: Chat,
  },
  {
    exact: true,
    path: PATH_NAME.CHAT2,
    component: Chat2,
  },
  {
    exact: true,
    path: PATH_NAME.CHAT3,
    component: ChatOPENAI,
  },
  {
    exact: true,
    path: PATH_NAME.FILE_UPLOAD,
    component: FileUpload,
  },
  {
    exact: true,
    path: PATH_NAME.SETTINGS,
    component: SettingChat,
  },
  {
    exact: true,
    path: PATH_NAME.USER,
    component: User,
  },
  {
    exact: true,
    path: PATH_NAME.CONTACTS,
    component: Contacts,
  },
  {
    exact: true,
    path: PATH_NAME.TASKS,
    component: Tasks,
  },
  // {
  //   exact: true,
  //   path: PATH_NAME.SETTING_CHAT,
  //   component: SettingChat,
  // },
  {
    component: () => <Navigate to={PATH_NAME.ERROR_404} replace={true} />,
  },
];

export default List;
