import { Fragment, useEffect, useMemo, useState } from "react";
import { Badge, Dropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { connect, useDispatch } from "react-redux";
import { ThemeChanger } from "stores/action";
import store from "stores/store";
import { logout } from "stores/actions/auth.action";
import { getUser } from "services/localStorage";
import DialogEditProfile from "./DialogEditProfile";
import Menu from "./Menu";
import HorizontalMenu from "./horizontalMenu";
import NewMenu from "./newMenu";
import { PATH_NAME } from "configs";

const NewHeader = ({ local_varaiable, ThemeChanger }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPopupEdit, setShowPopupEdit] = useState(false);
  const handleFullscreenChange = () => {
    setFullScreen(!!document.fullscreenElement);
  };

  useEffect(() => {
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  function menuClose() {
    const theme = store.getState().theme;
    ThemeChanger({ ...theme, toggled: "close" });
  }

  const initialNotifications = [
    {
      id: 1,
      avatarColor: "primary",
      icon: "ti-gift",
      text1: "Your Order Has Been Shipped",
      text2: "Order No: 123456 Has Shipped To YourDelivery Address",
      class: "",
      class1: "",
    },
    {
      id: 2,
      avatarColor: "secondary",
      icon: "ti-discount-2",
      text1: "Discount Available",
      text2: "Discount Available On Selected Products",
      class: "",
      class1: "",
    },
    {
      id: 3,
      avatarColor: "pink",
      icon: "ti-user-check",
      text1: "Account Has Been Verified",
      text2: "Your Account Has Been Verified Successfully",
      class: "",
      class1: "",
    },
    {
      id: 4,
      avatarColor: "warning",
      icon: "ti-circle-check",
      text1: "Order Placed ",
      text2: "Order Placed Successflly",
      class: "text-warning",
      class1: " ID:1116773",
    },
    {
      id: 5,
      avatarColor: "success",
      icon: "ti-clock",
      text1: "Order Delayed",
      text2: "Order Delayed Unfortunately",
      class: "text-success",
      class1: " ID:7731116",
    },
  ];

  const [notifications, setNotifications] = useState([...initialNotifications]);

  const handleNotificationClose = (index) => {
    const updatedNotifications = [...notifications];
    updatedNotifications.splice(index, 1);
    setNotifications(updatedNotifications);
  };
  const handleLogout = () => {
    dispatch(logout());
    navigate(PATH_NAME.LOGIN);
  };

  const user = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);

  const handleLicenseOpen = () => {
    navigate(PATH_NAME.LICENSE_PAGE);
  };

  return (
    <Fragment>
      <header className="app-header bg-light">
        <div className="main-header-container container-fluid">
          <div className="header-content-left">
            <div className="header-element">
              {/* <HorizontalMenu /> */}
              <NewMenu />
            </div>
          </div>
          <div className="header-content-right">
            <Dropdown className="header-element header-profile">
              <Dropdown.Toggle
                variant=""
                className="header-link"
                id="mainHeaderProfile"
                data-bs-toggle="dropdown"
                data-bs-auto-close="outside"
                aria-expanded="false"
                style={{ color: "#000" }}
              >
                <div className="d-flex align-items-center">
                  <div className="d-sm-block d-none">
                    <p className="fw-semibold mb-0 lh-1 fs-13 text-start">
                      {user.username} - {user.roleUser.toLowerCase()}
                    </p>
                    <span className="op-7 fw-normal d-block fs-11">{user.email}</span>
                  </div>
                </div>
              </Dropdown.Toggle>
              <Dropdown.Menu
                align="end"
                as="ul"
                className="main-header-dropdown dropdown-menu pt-0 overflow-hidden header-profile-dropdown dropdown-menu-end"
                aria-labelledby="mainHeaderProfile"
              >
                <Dropdown.Item className="d-flex" href="#" onClick={() => setShowPopupEdit(true)}>
                  <i className="ti ti-user-circle fs-18 me-2 op-7"></i>Profile
                </Dropdown.Item>
                <Dropdown.Item className="d-flex" href="#" onClick={handleLicenseOpen}>
                  <i className="ti ti-certificate fs-18 me-2 op-7"></i>License
                </Dropdown.Item>
                <Dropdown.Item className="d-flex" href="#" onClick={handleLogout}>
                  <i className="ti ti-logout fs-18 me-2 op-7"></i>Log Out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </header>
      <DialogEditProfile openDialog={showPopupEdit} onOk={() => setShowPopupEdit(false)} onCancel={() => setShowPopupEdit(false)} />
    </Fragment>
  );
};

const mapStateToProps = (state) => ({
  local_varaiable: state,
});
export default connect(mapStateToProps, { ThemeChanger })(NewHeader);
