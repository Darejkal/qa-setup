import * as React from 'react';
import { useDispatch } from 'react-redux';
import mermaid from "mermaid";
import clsx from "clsx";
import { Modal, Button } from "react-bootstrap";

export default function DialogPreview({ openDialog, status, workflow, onCancel }) {
  const dispatch = useDispatch();
  const [flowChart, setFlowChart] = React.useState('');

  const generateFlowChartDesc = () => {
    let chartStr = 'graph TD;';
    status.forEach((item) => {
      chartStr += `A${item.id}(${item.name});`;
    });

    // generate style
    const fillStart = "fill:#FFBC58,stroke:#EEAF0D,stroke-width:2px";
    const fillStep = "fill:#E2EEFA,stroke:#6090EC,stroke-width:2px";
    const fillEnd = "fill:#A3CDFF,stroke:#0D82EE,stroke-width:2px";
    status.forEach((item) => {
      if (item.isStart) {
        chartStr += `style A${item.id} ${fillStart};`;
      } else if (item.isEnd) {
        chartStr += `style A${item.id} ${fillEnd};`;
      } else {
        chartStr += `style A${item.id} ${fillStep};`;
      }
    });

    workflow.forEach((item) => {
      chartStr += `A${item.sourceStatus.id} -->|${item.name}| A${item.destinationStatus.id};`;
    });
    return chartStr;
  };
  React.useEffect(() => {
    if (openDialog && flowChart) {
      mermaid.initialize({ startOnLoad: true });
      mermaid.contentLoaded();
    }
    setFlowChart(generateFlowChartDesc());
  }, [openDialog]);

  React.useEffect(() => {
    if (openDialog) {
      mermaid.initialize({ startOnLoad: true });
      mermaid.contentLoaded();
    }
  }, [flowChart]);

  return (
    <>
      <Modal
        size={"xl"}
        show={openDialog}
        className={clsx("modal fade", "modal-backdrop-show")}
        onHide={onCancel}
        centered
        backdrop="static"
        style={{ backdropFilter: "brightness(0.5)" }}
      >
        <Modal.Header closeButton>
          <Modal.Title as="h6">Preview</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {flowChart && (
              <div style={{ display: 'flex', justifyContent: 'center' }} className="mermaid">{flowChart}</div>
            )}
          </div>

        </Modal.Body>
      </Modal>
    </>
  )
} 