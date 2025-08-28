import { useMemo } from "react";
import { Card, Container, Dropdown, Navbar, Nav, NavDropdown } from "react-bootstrap";
import { Link } from "react-router-dom";
import { checkHasRole } from "configs/userRole";
import { getUser } from "services/localStorage";
import { MENUITEMS } from "./sidemenu";
import { useLocation } from "react-router-dom";
import "./menuStyle.scss";
import logo1 from "../../../assets/images/brand-logos/desktop-logo.svg";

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
  const colorDefault = { color: "#000" };
  const borderBottom = { borderBottom: "2px solid #845adf" };
  const menuActive = useMemo(() => {
    const parts = location.pathname.split("/");
    let result = parts[1];
    result = result.charAt(0).toUpperCase() + result.slice(1);
    return result;
  }, [location.pathname]);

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
                              className="nav-link"
                              to={lever1.path}
                              style={{
                                fontSize: "14px",
                                color: location.pathname === lever1.path ? "#845adf" : "#000",
                              }}
                            >
                              {lever1.title}
                            </Nav.Link>
                          </Nav.Item>
                        ) : (
                          <Nav.Item key={idx} className={`nav-item dropdown font-weigh-bold ${lever1.title === menuActive ? "activeDropdown" : ""}`}>
                            <NavDropdown
                              as={Link}
                              className={`${location.pathname.startsWith(lever1.path) ? "active" : ""}`}
                              title={lever1.title}
                              id="basic-nav-dropdown"
                              fontWeight="bolder"
                              style={lever1.title === menuActive ? colorActive : colorDefault}
                            >
                              {lever1.children &&
                                lever1.children.map(
                                  (lever2) =>
                                    checkHasRole(lever2.requireRoles, roleUser) && (
                                      <div key={lever2.path}>
                                        <NavDropdown.Item
                                          as={Link}
                                          to={lever2.path}
                                          style={{
                                            fontSize: "14px",
                                            color: location.pathname === lever2.path ? "#845adf" : "#000",
                                          }}
                                        >
                                          {lever2.title}
                                        </NavDropdown.Item>
                                      </div>
                                    )
                                )}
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
