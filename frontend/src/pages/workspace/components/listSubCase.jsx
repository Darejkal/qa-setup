import React, { useEffect, useState } from "react";
import { Button, Tooltip, Overlay, ProgressBar, OverlayTrigger } from "react-bootstrap";

import CaseService from "services/caseServices";
import DialogCase from "pages/cmp/case/Dialog";

import "./style.scss";
import SubCaseTable from "./subCaseTable";
import { ActionType } from "components/Dialog/constant";

const listSubCase = ({ caseObject, setCaseObject, selectCase, rootCase, updated }) => {
  const [listSubCase, setListSubCase] = useState([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoveredElement, setHoveredElement] = useState(null);
  const [openAddChildCaseDiaglog, setOpenAddChildCaseDiaglog] = useState(false);
  const [selectedNodeKey, setSelectedNodeKey] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const formatCaseTreeDataV1 = (data) => {
    return data.map((item) => {
      return {
        id: item.id,
        key: item.id,
        label: item.name,
        data: {
          countComments: item?.data?.countComments,
          countContents: item?.data?.countContents,
          label: item.name,
          status: item?.data?.status,
          assignee: item?.data?.assign,
        },
        children: formatCaseTreeDataV1(item.children),
      };
    });
  };

  const fetchCaseTree = async (selectCaseId) => {
    if (!rootCase) return;
    try {
      setIsLoading(true);
      const getTree = await CaseService.fetchCaseTreeById(rootCase.caseId);

      const tree = getTree.data;
      const formattedTreeV2 = formatCaseTreeDataV1(tree.children);

      const nodes = [
        {
          id: tree.id,
          key: tree.id,
          label: tree.name,
          // icon: "pi pi-fw pi-briefcase",
          data: {
            case_name: tree.name,
            countComments: tree?.data?.countComments,
            countContents: tree?.data?.countContents,
            status: tree?.data?.status,
            assignee: tree?.data?.assign,
          },
          children: formattedTreeV2,
        },
      ];
      setListSubCase(nodes);
      expandAll(nodes);
      selectCase(selectCaseId || caseObject.caseId);
      setSelectedNodeKey(selectCaseId || caseObject.caseId);
    } catch (error) {
      console.error("Error fetching case tree:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCaseTree();
  }, [updated, rootCase]);

  const hideTooltip = () => {
    setHoveredNode(null);
    setHoveredElement(null);
  };
  const onClickCmt = (e) => {
    const element = document.getElementById("myDiv");
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      console.log("Element with id 'myDiv' not found");
    }
    onNodeClick(e);
  };
  const onNodeClick = (e) => {
    if (caseObject.caseId === e?.id) return;
    selectCase(e?.id);
    setSelectedNodeKey(e?.key);
  };

  const selectNode = (nodeId) => {
    const cases = [...listSubCase];
    cases.map((node) => {
      if (node.key === nodeId) {
        selectCase(node.id);
      }
      if (node.children) {
        selectNode(node.children, nodeId);
      }
    });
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

  const handleAddChildCase = () => {
    setOpenAddChildCaseDiaglog(true);
    //
  };
  const [expandedKeys, setExpandedKeys] = useState(null);

  const expandAll = (nodes) => {
    let _expandedKeys = {};
    for (let node of nodes) {
      expandNode(node, _expandedKeys);
    }
    setExpandedKeys(_expandedKeys);
  };

  const expandNode = (node, _expandedKeys) => {
    if (node.children && node.children.length) {
      _expandedKeys[node.key] = true;

      for (let child of node.children) {
        expandNode(child, _expandedKeys);
      }
    }
  };
  const renderTooltip = (props) => {
    return (
      <Tooltip id="button-tooltip" {...props}>
        <Button
          variant="primary"
          size="sm"
          onClick={() => console.log(hoveredNode)}
        >
          Action
        </Button>
        <Button variant="secondary" size="sm" onClick={hideTooltip}>
          Hide
        </Button>
      </Tooltip>
    );
  };

  return (
    <div className="widget-item" id="case-structure">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">Case Structure</h6>
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>Add child case</Tooltip>}>
          <button className="header-button" onClick={handleAddChildCase}>
            <i className="pi pi-fw pi-plus-circle align-middle" />
          </button>
        </OverlayTrigger>
      </div>
      {isLoading && <ProgressBar className="w-100 mt-1" animated now={100} />}
      <div
        className="d-flex pt-1 overflow-scroll"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
        }}
      >
        <div className="p-1">
          <SubCaseTable dataTable={listSubCase} onClick={onNodeClick} onClickCmt={onClickCmt} selectionKeys={selectedNodeKey} />
          <Overlay
            target={hoveredElement}
            show={hoveredNode !== null}
            placement="right"
          >
            {(props) => renderTooltip(props)}
          </Overlay>
        </div>
      </div>

      <DialogCase
        title="Child Case"
        caseData={null}
        parentCaseId={caseObject.caseId}
        type={ActionType.Create}
        openDialog={openAddChildCaseDiaglog}
        onOk={(created) => {
          setCaseObject(created);
          fetchCaseTree(created?.caseId);
          setOpenAddChildCaseDiaglog(false);
        }}
        onCancel={() => setOpenAddChildCaseDiaglog(false)}
      />
    </div>
  );
};

export default listSubCase;
