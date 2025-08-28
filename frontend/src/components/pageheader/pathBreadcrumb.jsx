import React, { useState, useEffect } from "react";
import { Breadcrumb } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { PATH_NAME } from "configs";
import { getUser } from "services/localStorage";
import "./styles.scss";

const myAccount = JSON.parse(getUser());
const PathBreadcrumb = ({ caseObject }) => {
  const navigate = useNavigate();
  const [paths, setPaths] = useState([]);
  const createPathData = (data) => {
    const myAlias = myAccount?.company?.slice(0, 3).toUpperCase();
    const resultPath = data?.parentCases?.map((item, index) => ({
      text: item.caseName,
      alias: `${myAlias}-${item.caseId}`,
      isActive: false,
      id: item.caseId,
    })) || [];

    const activePath = {
      id: data?.caseId,
      text: data?.caseName,
      isActive: true,
      alias: `${myAlias}-${data?.caseId}`,
    };

    return [...resultPath, activePath];
  }
  const handlePathClick = (path) => {
    const newUrl = PATH_NAME.WORKSPACE.replace(':alias', path.alias.toUpperCase());
    navigate(newUrl);
    window.location.reload();
  };
  useEffect(() => {
    setPaths(createPathData(caseObject));
  }, [caseObject]);

  return (
    <nav
      aria-label="breadcrumb"
      className="d-flex align-items-center custom-path"
      style={{
        fontSize: "10px",
        position: "sticky",
        top: 60,
        zIndex: 1,
      }}
    >
      <div className="d-flex align-items-center">
        <span className="text-uppercase">PATH: </span> &nbsp;
        <Breadcrumb className="mb-0">
          {paths.map((path, index) => (
            <Breadcrumb.Item
              onClick={() => handlePathClick(path)}
              key={index}
              active={path.isActive}
              className="ps-1"
            >
              <span key={index} className="breadcrumb-item text-uppercase">
                {path.alias}
                {index !== paths.length - 1}
              </span>
            </Breadcrumb.Item>
          ))}
        </Breadcrumb>
      </div>
    </nav>
  );
};

export default PathBreadcrumb;
