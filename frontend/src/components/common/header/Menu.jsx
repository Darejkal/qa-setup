import { useMemo } from "react";
import { Dropdown, Nav, Tab } from "react-bootstrap";
import { Link } from "react-router-dom";
import { checkHasRole } from "configs/userRole";
import { getUser } from "services/localStorage";
import { MENUITEMS } from "./sidemenu";

const Menu = () => {
  const MENU = MENUITEMS[1].Items;
  const userData = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);
  const roleUser = userData.roleUser;

  return (
    <Tab.Container id="left-tabs-example">
      <Nav variant="pills" className="nav nav-pills mb-0" role="tablist">
        {MENU.map(
          (lever1, idx) =>
            checkHasRole(lever1.requireRoles, roleUser) && (
              <Dropdown className="nav-item dropdown" key={idx}>
                <Dropdown.Toggle className="nav-link dropdown-toggle" variant="" role="button" aria-expanded="false">
                  {lever1.title}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  {lever1.children &&
                    lever1.children.map(
                      (lever2, idx) =>
                        checkHasRole(lever2.requireRoles, roleUser) && (
                          <div key={idx}>
                            <Dropdown.Item className="dropdown-item" as={Link} to={lever2.path}>
                              {lever2.title}
                            </Dropdown.Item>
                            <Dropdown.Divider />
                          </div>
                        )
                    )}
                </Dropdown.Menu>
              </Dropdown>
            )
        )}
      </Nav>
    </Tab.Container>
  );
};

export default Menu;
