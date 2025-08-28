import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Col,
  Button,
  Tab,
  Nav,
  ProgressBar,
  Overlay,
  Tooltip,
} from "react-bootstrap";
import PageHeader from "components/pageheader/pageheader";
import { useDispatch } from "react-redux";
import { getData } from "helpers/responseServices";
import CaseService from "services/caseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import CaseDialog from "./Dialog";
import { getUser } from "services/localStorage";
import { NEW_PRIORITY } from "configs/commonConfigs";
import ConfirmDelete from "components/Dialog/confirmDelete";
import { formatDate } from "helpers/timeConvert";

import CaseTable from "./tableCase";


import "./styles.scss";

const myAccount = JSON.parse(getUser());

export default function Bugs() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [type, setType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const handleAdd = () => {
    setType(ActionType.Create);
    setOpenDialog(true);
  };
  const [caseData, setCaseData] = useState({});
  const [listAllCasesV2, setListAllCaseV2] = useState([]);
  const [listMyCasesV2, setListMyCasesV2] = useState([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredElement, setHoveredElement] = useState(null);
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [isOpenDelete, setIsOpenDelete] = useState(false);
  const [caseIdToDelete, setCaseIdToDelete] = useState(null);
  const alias = myAccount?.company.substring(0, 3).toUpperCase();

  const expandAll = (nodes, setExpand) => {
    let _expandedKeys = {};
    for (let node of nodes) {
      expandNode(node, _expandedKeys);
    }
    setExpand(_expandedKeys);
  };

  const expandNode = (node, _expandedKeys) => {
    if (node.children && node.children.length) {
      _expandedKeys[node.key] = true;

      for (let child of node.children) {
        expandNode(child, _expandedKeys);
      }
    }
  };
  const formatCaseTreeData = (data) => {
    return data.map((item) => {
      return {
        id: item.id,
        key: item.id,
        label: item.name,
        icon: "pi pi-fw pi-briefcase",
        children: formatCaseTreeData(item.children),
        link: `/workspace/${alias}-${item.id}`,
        selected: item.id === 2,
      };
    });
  };
  const formatCaseTreeDataV1 = (data) => {
    return data.map((item) => {
      return {
        id: item?.id,
        key: item?.id,
        data: {
          case_name: item?.name,
          case_type: item?.data?.caseType?.name || null,
          assignee: item?.data?.assign?.fullName || null,
          priority: item?.data?.priority === null ? "" :  NEW_PRIORITY.find(ob => ob.value === item?.data?.priority)?.label,
          due_date: item?.data?.dueDate  === null ? "" : formatDate(item?.data?.dueDate, 'DD-MM-YYYY'),
          link: `/workspace/${alias}-${item.id}`,
        },
        children: formatCaseTreeDataV1(item?.children)
      }
    });
  };

  const fetchAllCaseTree = async () => {
    try {
      const getAllCases = await CaseService.fetchAllCaseTree();
      const formattedTreeV2 = formatCaseTreeDataV1(getAllCases.data);
      setListAllCaseV2(formattedTreeV2);
      return;
    } catch (err) {
      throw err;
    }
  };

  const fetchMyCaseTree = async () => {
    try {
      const getAllCases = await CaseService.fetchAllCaseTree(myAccount.id);
      const formattedTree = formatCaseTreeData(getAllCases.data);
      const formattedTreeV2 = formatCaseTreeDataV1(getAllCases.data);
      setListMyCasesV2(formattedTreeV2)
      return formattedTree;
    } catch (err) {
      throw err;
    }
  };

  // const fetchData = async () => {
  //   try {
  //     setIsLoading(true);
  //     await Promise.all([fetchAllCaseTree(), fetchMyCaseTree()]);
  //   } catch (err) {
  //     dispatch(Message.Error.Show("Fetching data error"));
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const fetchData = async () => {
    setIsLoading(true);
    try {
      await fetchAllCaseTree();
      await fetchMyCaseTree();
    } catch (err) {
      dispatch(Message.Error.Show("Fetching data error"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConfirmDelete = async () => {
    try {
      const res = await CaseService.deleteById(caseIdToDelete);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchData();
        dispatch(Message.Success.Delete("Case"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.response.data.message));
    } finally {
      setOpenConfirmDelete(false);
    }
  };
  const handleDelete = (rowData) => {
    setCaseIdToDelete(rowData?.id);
    setIsOpenDelete(true);
  }
  const showConfirmDelete = () => {
    setHoveredElement(null);
    setOpenConfirmDelete(true);
  };

  const renderTooltip = (props) => {
    return (
      <Tooltip id="button-tooltip" {...props}>
        <Button
          variant="danger"
          size="sm"
          onClick={showConfirmDelete}
        >
          Remove
        </Button>
      </Tooltip>
    );
  };

  const hideTooltip = () => {
    setHoveredNode(null);
    setHoveredElement(null);
  };

  const handleClickOutside = (event) => {
    const tooltip = document.querySelector("#button-tooltip");
    if (tooltip && !tooltip.contains(event.target)) {
      hideTooltip();
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleEditCase = (rowData) => {
    setOpenDialog(true);
    setType(ActionType.Edit);
    setCaseData(rowData)
  }
  return (
    <>
      <PageHeader title="Case Management" />
      {isLoading && <ProgressBar className="w-100 mt-1" animated now={100} />}
      <Col xl={12} >
        <Card className="custom-card h-100">
          <Card.Body>
            <div style={{ position: 'absolute', right: '20px' }}>
              <Button
                variant="info"
                onClick={handleAdd}
                className="rounded-pill"
              >
                Add
              </Button>
            </div>
            <Tab.Container defaultActiveKey="all-case" style={{padding: 0}}>
              <Nav
                variant="pills"
                className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block"
                id="myTab1"
                role="tablist"
                defaultActiveKey="first"
                style={{ width: "450px" }}
              >
                <Nav.Item>
                  <Nav.Link eventKey="all-case" id="order-tab" type="button">
                    <i className="ti ti-align-justified me-1 align-middle"></i>
                    All Cases
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="my-case" id="confirmed-tab" type="button">
                    <i className="ti ti-chart-dots-3 me-1 align-middle"></i>My
                    Cases
                  </Nav.Link>
                </Nav.Item>
              </Nav>
              <Tab.Content className="tab-content" id="myTabContent">
                <Tab.Pane
                  className="tab-pane fade text-muted"
                  id="order-tab-pane"
                  role="tabpanel"
                  eventKey="all-case"
                  aria-labelledby="home-tab"
                  tabIndex={0}
                  style={{padding: 0}}
                >
                  <CaseTable dataTable={listAllCasesV2} onEdit={handleEditCase} onDelete={handleDelete} />
                </Tab.Pane>
                <Tab.Pane
                  className="tab-pane fade show  text-muted"
                  id="confirm-tab-pane"
                  eventKey="my-case"
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                  tabIndex={0}
                  style={{padding: 0}}
                >
                  <CaseTable dataTable={listMyCasesV2} onEdit={handleEditCase} onDelete={handleDelete} />
                </Tab.Pane>
              </Tab.Content>
            </Tab.Container>
          </Card.Body>
        </Card>
      </Col>

      <CaseDialog
        title="Case"
        caseData={caseData}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          fetchData();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />

      <Overlay
        target={hoveredElement}
        show={hoveredElement !== null}
        placement="right"
      >
        {(props) => renderTooltip(props)}
      </Overlay>

      <ConfirmDelete
        open={isOpenDelete}
        title={"Remove Case"}
        text={"Are you sure you want to delete this case?"}
        cancel={() => setIsOpenDelete(false)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
