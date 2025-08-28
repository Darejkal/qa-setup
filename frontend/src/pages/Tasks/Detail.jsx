import * as React from 'react';
import { Tab, Nav } from 'react-bootstrap';
import { useParams, useLocation, useNavigate } from 'react-router-dom';

import Pageheader from 'components/pageheader/pageheader';
import { PATH_NAME } from 'configs';
import tasksServices from 'services/tasksServices';
import { checkHasPermission, PERMISSIONS } from 'configs/userRole';

import Kb from './tabKB'
import TabTemplate from './tabTemplate';
import TabConfiguration from './tabConfiguration';

export default function TaskDetail() {
  if (!checkHasPermission(PERMISSIONS.READ_KB)) {
    navigate(PATH_NAME.ERROR_403);
  }

  const navigate = useNavigate();
  const location = useLocation();
  const [activeKey, setActiveKey] = React.useState("kb");
  const { id } = useParams();
  const [task, setTask] = React.useState({});

  const fetchTaskById = async (id) => {
    try {
      const res = await tasksServices.TASK.fetchById(id);
      if (res.status === 200) {
        setTask(res.data.data);
      }
    } catch (error) {
      console.error("Error getting Task:", error);
    }
  }
  React.useEffect(() => {
    fetchTaskById(id);
  }, [id]);
  

  return (
    <React.Fragment>
      <Pageheader backLink={PATH_NAME.TASKS} title={`Task: ${task.name}`} />
      <Tab.Container activeKey={activeKey} onSelect={(k) => setActiveKey(k)} style={{padding: 0, position: "relative"}}>
        <Nav
          variant="pills"
          className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block"
          role="tablist"
          defaultActiveKey="first"
        >
          <Nav.Item>
            <Nav.Link eventKey="kb" type="button">
              <i className="ti ti-align-justified me-1 align-middle"></i>
              Knowledge Bases
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="template" type="button">
              <i className="ri ri-book-2-line me-1 align-middle"></i>
              Output Template
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link eventKey="configuration" type="button">
              <i className="ri ri-equalizer-line me-1 align-middle"></i>
              Setting
            </Nav.Link>
          </Nav.Item>
        </Nav>
        <Tab.Content className="tab-content">
          {activeKey === 'kb' && (
            <Tab.Pane className={`tab-pane fade show ${activeKey === "kb" ? 'active' : ''}`} eventKey="kb" style={{padding: 0}} >
              <Kb id={id} />
            </Tab.Pane>
          )}
          {activeKey === 'template' && (
            <Tab.Pane className={`tab-pane fade show ${activeKey === "kb" ? 'active' : ''}`} eventKey="template" style={{padding: 0}} >
              <TabTemplate task={task} setTask={setTask} />
            </Tab.Pane>
          )}
          {activeKey === 'configuration' && (
            <Tab.Pane className={`tab-pane fade show ${activeKey === "kb" ? 'active' : ''}`} eventKey="configuration" style={{padding: 0}} >
              <TabConfiguration task={task} setTask={setTask} />
            </Tab.Pane>
          )}
        </Tab.Content>
      </Tab.Container>
    </React.Fragment>
  )
}
