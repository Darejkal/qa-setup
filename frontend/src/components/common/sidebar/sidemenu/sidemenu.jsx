import { PATH_NAME } from "configs/index";
import { USER_ROLE } from "configs/index";
import { getUser } from "services/localStorage";

export const DASHBOARD_ITEM = {
  icon: <i className="side-menu__icon bx bx-home"></i>,
  type: "link",
  Name: "",
  active: false,
  selected: false,
  title: "Dashboards",
  badge: "",
  badgetxt: "",
  class: "badge bg-warning-transparent ms-2",
  path: PATH_NAME.DASHBOARD,
};

export const MENUITEMSV1 = [
  {
    menutitle: "MENU",
    Items: [
      {
        icon: <i className="side-menu__icon bx bx-chat"></i>,
        type: "link",
        Name: "",
        active: false,
        selected: false,
        title: "Chat",
        badge: "",
        badgetxt: "",
        class: "badge bg-warning-transparent ms-2",
        path: PATH_NAME.CHAT,
      },
      // {
      //   icon: <i className="side-menu__icon bx bx-chat"></i>,
      //   type: "link",
      //   Name: "",
      //   active: false,
      //   selected: false,
      //   title: "Chat 2",
      //   badge: "",
      //   badgetxt: "",
      //   class: "badge bg-warning-transparent ms-2",
      //   path: PATH_NAME.CHAT2,
      // },
      // {
      //   icon: <i className="side-menu__icon bx bx-chat"></i>,
      //   type: "link",
      //   Name: "",
      //   active: false,
      //   selected: false,
      //   title: "Chat OpenAI",
      //   badge: "",
      //   badgetxt: "",
      //   class: "badge bg-warning-transparent ms-2",
      //   path: PATH_NAME.CHAT3,
      // },
    ],
  },
  {
    menutitle: "Configuration",
    Items: [
      {
        icon: <i className="side-menu__icon bx bx-task"></i>,
        type: "link",
        Name: "",
        active: false,
        selected: false,
        title: "Tasks - Knowledge Bases",
        badge: "",
        badgetxt: "",
        class: "badge bg-warning-transparent ms-2",
        path: PATH_NAME.TASKS,
      },,{
        icon: <i className="side-menu__icon bx bxs-user-plus"></i>,
        type: "link",
        Name: "",
        active: false,
        selected: false,
        title: "Users",
        badge: "",
        badgetxt: "",
        class: "badge bg-warning-transparent ms-2",
        path: PATH_NAME.USER,
      } ,{
        icon: <i className="side-menu__icon bx bx-cog"></i>,
        type: "link",
        Name: "",
        active: false,
        selected: false,
        title: "Settings",
        badge: "",
        badgetxt: "",
        class: "badge bg-warning-transparent ms-2",
        path: PATH_NAME.SETTING_CHAT,
      },
    ],
  }
];

const getChildrenCount = (item) => `${item.children.length}`;

MENUITEMSV1.forEach((menu) => {
  menu.Items.forEach((item) => {
    if (item.children) {
      item.badgetxt = getChildrenCount(item);
    }
  });
});
