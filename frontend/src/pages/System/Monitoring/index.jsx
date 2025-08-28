import * as React from "react";
import { MENU } from "configs/menuNavbar";
import Pageheader from "components/pageheader/pageheader";
import { Col, Row } from "react-bootstrap";

export default function SystemMonitoring() {
  const title = MENU.System.Monitoring;

  return (
    <>
      <Pageheader title={title} />
      <div
        style={{
          position: "relative",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <iframe
          title="System Monitoring"
          style={{
            width: "100%",
            height: "100%",
            border: "none",
            position: "relative",
            top: "-40px",
          }}
          src={import.meta.env.REACT_APP_SYSTEM_MONITORING_URL ?? ""}
        />
      </div>
    </>
  );
}
