import React, { useMemo } from "react";
import { Col, Nav, Row, Tab } from "react-bootstrap";

const VerticalTab = (props) => {
  const { value, onTabChange, items, maxHeight } = props;
  const handleChange = (newValue) => {
    onTabChange(newValue);
  };
  const visibleItems = useMemo(
    () =>
      items.filter((f) => {
        if (f.isShow === undefined) {
          return true;
        }
        return f.isShow === true;
      }),
    [items]
  );

  const visibleContents = useMemo(
    () =>
      items.filter((f) => {
        return f.value === value;
      }),
    [items, value]
  );

  const tabStyles = useMemo(() => {
    if (!maxHeight) return null;
    return {
      overflowY: "auto",
      maxHeight,
    };
  }, [maxHeight]);

  return (
    <>
      <Tab.Container id="left-tabs-vertical" defaultActiveKey={value} onSelect={handleChange}>
        <Row>
          <Col md={3} style={tabStyles}>
            <Nav variant="pills" className="nav flex-column nav-pills me-3 tab-style-7" role="tablist">
              {visibleItems.map((item) => (
                <Nav.Link key={item.value} eventKey={item.value} className=" text-start " id={`main-tab-${item.value}`} type="button">
                  {item.label}
                </Nav.Link>
              ))}
            </Nav>
          </Col>
          <Col md={9} style={tabStyles}>
            <Tab.Content id="v-pills-tabContent">
              {visibleContents.map((item) => (
                <Tab.Pane id={`main-panel-${item.value}`} role="tabpanel" key={item.value} eventKey={item.value} tabIndex={item.index}>
                  {item.content}
                </Tab.Pane>
              ))}
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
    </>
  );
};

export default VerticalTab;
