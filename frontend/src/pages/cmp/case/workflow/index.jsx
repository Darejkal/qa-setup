import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row, Button, Dropdown } from "react-bootstrap";
import PageHeader from "components/pageheader/pageheader";
import mermaid from "mermaid";

export default function Workflow() {
  // const dispatch = useDispatch();
  const [type, setType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const flowChart = `
    graph TD;
      A(Start);
      B(Step 1);
      C(Step 2);
      D(Step 3);
      F(Step 4);
      style A fill:#FFBC58,stroke:#EEAF0D,stroke-width:2px;
      style B fill:#E2EEFA,stroke:#6090EC,stroke-width:2px;
      style C fill:#E2EEFA,stroke:#6090EC,stroke-width:2px;
      style D fill:#E2EEFA,stroke:#6090EC,stroke-width:2px;
      style F fill:#A3CDFF,stroke:#0D82EE,stroke-width:2px;
      A --> B;
      B --> C;
      C --> D;
      D --> F;
      A --> D;
      A --> F;
  `;
  const reload = () => {
    mermaid.initialize({ startOnLoad: true });
    mermaid.contentLoaded();
  };
  useEffect(() => {
    mermaid.initialize({ startOnLoad: true });
    mermaid.contentLoaded();
  }, []);
  return (
    <>
      <PageHeader title="Workflow" />
      <Row>
        <Button onClick={reload} variant="primary" className="mr-2">
          Reload
        </Button>
        <Col>
          <div className="mermaid">{flowChart}</div>
        </Col>
      </Row>
    </>
  );
}
