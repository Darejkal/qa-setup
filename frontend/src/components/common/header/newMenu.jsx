import { useMemo, useState, useEffect, useRef } from "react";
import { Card, Container, Dropdown, Navbar, Nav, NavDropdown } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { checkHasRole } from "configs/userRole";
import { getUser } from "services/localStorage";
import { MENUITEMS } from "./sidemenu";
import { useLocation } from "react-router-dom";
import "./menuStyle.scss";
import logo1 from "../../../assets/images/brand-logos/desktop-logo.svg";
import { clsx } from "clsx";
const HorizontalMenu = () => {
  const MENU = MENUITEMS[1].Items;
  const userData = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);
  const roleUser = userData.roleUser;
  const location = useLocation();

  const colorActive = { color: "#845adf" };
  const colorDefault = { color: "#333335" };
  const borderBottom = { borderBottom: "2px solid #845adf" };
  const menuActive = useMemo(() => {
    const parts = location.pathname.split("/");
    let result = parts[1];
    result = result.charAt(0).toUpperCase() + result.slice(1);
    return result;
  }, [location.pathname]);
  const [isOpen, setIsOpen] = useState(false);
  const shouldHandleClick = (lever1) => lever1.title === "Management" || isOpen;

  const handleClickMenu = (e) => {
    setIsOpen(!isOpen);
  };
  useEffect(() => {
    if (isOpen) {
      if (location.pathname === "/dashboard" || location.pathname === "/investigate") {
        setIsOpen(false);
      }
    }
  }, [location.pathname]);
  const dropdownRef = useRef(null);
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  const navigate = useNavigate();
  const handleClickItem = (path) => {
    navigate(path);
  }
  const handleCheckItem = (event) => {
    const tmpItem = event.target.classList.contains('custom-menu_col');
    if (tmpItem) {
      event.preventDefault();
    }
  }
  return (
    <Card className="custom-card card" style={{ margin: "0px" }}>
      <Card.Body className="card-body p-0" style={{ display: "flex", alignItems: "center" }}>
        <Navbar expand="lg" className="navbar navbar-expand-lg bg-light" style={{ padding: 0 }}>
          <Container fluid>
            <Navbar.Brand>
              <img src={logo1} alt="" className="d-inline-block align-text-top" style={{ height: "3rem" }} />
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse className="" id="navbarSupportedContent">
              <Nav as="ul" className="navbar-nav me-auto mb-2 mb-lg-0" style={{ fontSize: "14px" }}>
                <Nav.Item>
                  <Nav.Link
                    className={` fw-bolder ${location.pathname === "/dashboard" ? "active border-radius-top" : ""}`}
                    aria-current="page"
                    as={Link}
                    to="/"
                  >
                    Dashboards
                  </Nav.Link>
                </Nav.Item>
                {MENU.map(
                  (lever1, idx) =>
                    checkHasRole(lever1.requireRoles, roleUser) && (
                      <>
                        {lever1.type === "link" ? (
                          <Nav.Item>
                            <Nav.Link
                              as={Link}
                              className={clsx("nav-link", lever1.title === menuActive ? "active border-radius-top" : "")}
                              to={lever1.path}
                              style={{
                                fontSize: "14px",
                                color: location.pathname === lever1.path || location.pathname.startsWith(lever1.path) ? "#845adf" : "#333335",
                                fontWeight: "bolder",
                              }}
                            >
                              {lever1.title}
                            </Nav.Link>
                          </Nav.Item>
                        ) : (
                          <Nav.Item
                            key={idx}
                            className={`nav-item dropdown font-weigh-bold ${lever1.title === "Management" ? "custom-menu" : ""} ${lever1.title === menuActive ? "activeDropdown" : ""
                              }`}
                          >
                            <NavDropdown
                              as={Link}
                              className={`${location.pathname.startsWith(lever1.path) ? "active" : ""} `}
                              title={lever1.title}
                              id="basic-nav-dropdown"
                              fontWeight="bolder"
                              style={lever1.title === menuActive ? colorActive : colorDefault}
                              onClick={shouldHandleClick(lever1) ? handleClickMenu : ""}
                              ref={dropdownRef}
                            // onClickOutside={handleOutsideClick}
                            >
                              {lever1.children &&
                                lever1.children.map((lever2) => (
                                  <div className="custom-menu_col" key={lever2.path} onClick={(event) => handleCheckItem(event)}>
                                    {checkHasRole(lever2.requireRoles, roleUser) && (
                                      <div style={{ display: "flex", flexWrap: "wrap" }}>
                                        {lever2.children ? (
                                          isOpen && (
                                            <NavDropdown.Item style={{ fontSize: "14px" }}>
                                              <div
                                                style={{
                                                  margin: "0 16px",
                                                  height: "auto",
                                                  overflow: "auto",
                                                }}
                                              >
                                                <span className="text-opacity-75 fw-bold disable-hover" style={{ fontSize: "15px" }}>
                                                  {lever2.title}
                                                </span>
                                                <ul
                                                  style={{
                                                    listStyle: "none",
                                                    padding: 0,
                                                    margin: 0,
                                                  }}
                                                >
                                                  {lever2.children.map((childItem) => (
                                                    // <Nav.Item>
                                                    <Nav.Link
                                                      // as={Link}
                                                      className="nav-link cus-hover fw-light"
                                                      // to={childItem.path}
                                                      style={{
                                                        fontSize: "14px",
                                                        color: location.pathname === childItem.path ? "#845adf" : "#333335",
                                                        fontWeight: "bolder",
                                                        padding: "10px 0",
                                                      }}
                                                      onClick={(event) => {
                                                        if (event.target === event.currentTarget) {
                                                          handleClickItem(childItem.path);
                                                        }
                                                      }}
                                                    >
                                                      {childItem.title}
                                                    </Nav.Link>

                                                  ))}
                                                </ul>
                                              </div>
                                            </NavDropdown.Item>
                                          )
                                        ) : (
                                          <NavDropdown.Item
                                            as={Link}
                                            to={lever2.path}
                                            style={{
                                              fontSize: "14px",
                                              color: location.pathname === lever2.path ? "#845adf" : "#333335",
                                            }}
                                          >
                                            {lever2.title}
                                          </NavDropdown.Item>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                ))}
                            </NavDropdown>
                          </Nav.Item>
                        )}
                      </>
                    )
                )}
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      </Card.Body>
    </Card>
  );
};

export default HorizontalMenu;
