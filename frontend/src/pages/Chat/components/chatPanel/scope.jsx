import React, { useEffect, useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";

export default function Scope({ setting, setSetting, widthChat }) {
  const [widthDisplay, setWidthDisplay] = useState("");
  useEffect(() => {
    const tmpWidth = widthChat - 20;
    setWidthDisplay(tmpWidth);
  }, [widthChat]);
  return (
    <div
      className="d-flex justify-content-between"
      style={{ backgroundColor: "white", minWidth: "150px", width: widthDisplay + "px", marginLeft: "10px" }}
    >
      <div className="" style={{ display: "flex", alignItems: "center" }}>
        <button
          role="button"
          className={`fs-14 fw-semibold btn btn-${setting.graph_mode === "global" ? "primary" : "default"} btn-sm`}
          onClick={(e) => {
            setSetting({ ...setting, graph_mode: "global" });
          }}
        >
          Overview
        </button>
        <button
          className={`fs-14 fw-semibold btn btn-${setting.graph_mode === "local" ? "primary" : "default"} btn-sm`}
          role="button"
          onClick={(e) => {
            setSetting({ ...setting, graph_mode: "local" });
          }}
        >
          Deep Dive
        </button>
        <button
          role="button"
          className={`fs-14 fw-semibold btn btn-${setting.graph_mode === "lightrag-hybrid" ? "primary" : "default"} btn-sm`}
          onClick={(e) => {
            setSetting({ ...setting, graph_mode: "lightrag-hybrid" });
          }}
        >
          Lightrag Hybrid
        </button>
      </div>
      <div className="" style={{ display: "flex", alignItems: "center" }}>
        <button
          role="button"
          className={`fs-14 fw-semibold btn btn-${setting.is_citation ? "primary" : "default"} btn-sm`}
          onClick={(e) => {
            setSetting({ ...setting, is_citation: !setting.is_citation });
          }}
        >
          Citation
        </button>
      </div>
      <OverlayTrigger placement={"bottom"} overlay={<Tooltip>Internet search </Tooltip>}>
        <button
          onClick={() => setSetting({ ...setting, internet: !setting.internet })}
          className={`btn btn-${setting.internet ? "primary" : "default"} btn-sm`}
        >
          <i className="ri-global-fill" style={{ fontSize: "18px" }}></i>
        </button>
      </OverlayTrigger>
    </div>
  );
}
