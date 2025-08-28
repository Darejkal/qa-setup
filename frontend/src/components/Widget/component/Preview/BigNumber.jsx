import React from "react";
import { Card } from "react-bootstrap";

const BigNumber = ({ dataSet }) => {
  return (
    <Card className="custom-card card-bg-info text-fixed-white">
      <Card.Body>
        <div className="flex-fill">
          {/* <p className="op-7 mb-0 fs-12">{dataSet.field}</p> */}
          <div className="d-flex align-items-center">
            <span className="fs-5 fw-semibold">{dataSet.value}</span>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

export default BigNumber;
