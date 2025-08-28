import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Tab, Nav } from "react-bootstrap";

import Pageheader from "components/pageheader/pageheader";
import PathBreadcrumb from "components/pageheader/pathBreadcrumb";
import TabDashboard from "./tabDashboard";
import TabActivities from "./tabActivities";
import TabCalendar from "./tabCalendar";
import TabContents from "./tabContents";
import Comment from "./components/comment";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [caseObject, setCaseObject] = useState(null);
  const [updated, setUpdated] = useState(Date.now());
  const [activeKey, setActiveKey] = useState("dashboard");

  return (
    <>
      <PathBreadcrumb caseObject={caseObject} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Pageheader isPath={true} title={caseObject ? caseObject.caseName : ''} />
      </div>

      <Tab.Container activeKey={activeKey} onSelect={(k) => setActiveKey(k)} style={{padding: 0, position: "relative"}}>
        <Nav
          variant="pills"
          className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block"
          role="tablist"
          defaultActiveKey="first"
        >
          <Nav.Item>
            <Nav.Link eventKey="dashboard" type="button">
              <i className="ti ti-align-justified me-1 align-middle"></i>
              Dashboard
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="contents" type="button">
              <i className="ti ti-chart-dots-3 me-1 align-middle"></i>
              Contents
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="comments" type="button">
              <i className="ti ti-chart-dots-3 me-1 align-middle"></i>
              Comments
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="activities" type="button">
              <i className="ti ti-chart-dots-3 me-1 align-middle"></i>
              Activities
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="calendar" type="button">
              <i className="ti ti-chart-dots-3 me-1 align-middle"></i>
              Calendar
            </Nav.Link>
          </Nav.Item>
        </Nav>
        <Tab.Content className="tab-content">
          <Tab.Pane className={`tab-pane fade show ${activeKey === "dashboard" ? 'active' : ''}`} eventKey="dashboard" style={{padding: 0}} >
            <TabDashboard caseObject={caseObject} setCaseObject={setCaseObject} updated={updated} setUpdated={setUpdated} />
          </Tab.Pane>
          {activeKey === "contents" && (
            <Tab.Pane className="tab-pane fade show active" eventKey="contents" style={{padding: 0}} >
              <TabContents caseObject={caseObject} setUpdated={setUpdated} />
            </Tab.Pane>
          )}
          {activeKey === "comments" && (
            <Tab.Pane className="tab-pane fade show active" eventKey="comments" style={{padding: 0}} >
              <Comment caseObject={caseObject} setUpdated={setUpdated} />
            </Tab.Pane>
          )}
          {activeKey === "activities" && (
            <Tab.Pane className="tab-pane fade show active" eventKey="activities" style={{padding: 0}} >
              <TabActivities caseObject={caseObject} />
            </Tab.Pane>
          )}
          {activeKey === "calendar" && (
            <Tab.Pane className="tab-pane fade show active" eventKey="calendar" style={{padding: 0}} >
              <TabCalendar caseObject={caseObject} />
            </Tab.Pane>
          )}
        </Tab.Content>
      </Tab.Container>
    </>
  );
}
