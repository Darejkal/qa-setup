import React from "react";
import { Button, Card, Link, ListGroup, Col } from "react-bootstrap";

const LicenseInfoComponent2 = () => {
  return (
    <Card.Body>
      <div className="row gy-3">
        <Col xl={4}>
          <p className="fw-semibold text-muted mb-1">Plan </p>
          <p className="fs-15 mb-1 fw-semibold">Standard</p>
        </Col>
        <Col xl={4}>
          <p className="fw-semibold text-muted mb-1">Perpetual </p>
          <div className="ms-auto">
            <span className="badge bg-success fs-12">Active</span>
          </div>
        </Col>
        <Col xl={4}>
          <p className="fw-semibold text-muted mb-1">Trial Months </p>
          <p className="fs-15 mb-1 fw-semibold">6</p>
        </Col>
        <div className="row py-3">
          <Col xl={4}>
            <p className="fw-semibold text-muted mb-1">Product</p>
            <p className="fs-15 mb-1 fw-semibold">VETC</p>
          </Col>
          <Col xl={4} style={{ paddingLeft: "20px" }}>
            <p className="fw-semibold text-muted mb-1">Customer</p>
            <p className="fs-15 mb-1 fw-semibold">Bitcare</p>
          </Col>
        </div>

        <div className=" border-block-end-dashed">
          <p className="fs-15 mb-2 me-4 fw-semibold">Modules </p>
          <div>
            <Link to="#" key={Math.random()}>
              <span className="badge bg-success fs-13">File Log</span>
            </Link>
            <Link to="#" key={Math.random()}>
              <span className="fs-13 badge bg-light text-muted m-1">Syslog</span>
            </Link>
            <Link to="#" key={Math.random()}>
              <span className=" fs-13 badge bg-light text-muted m-1">Windows Agent</span>
            </Link>
          </div>
        </div>
        <Col>
          <div className="pt-3">
            <p className="fs-15 mb-2 me-4 fw-semibold">Volumes </p>
            <ListGroup>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">Max EPS</div>
                  <span className="fs-12 text-muted">1000</span>
                </div>
              </ListGroup.Item>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">ClickHouse</div>
                  <span className="fs-12 text-muted">500</span>
                </div>
              </ListGroup.Item>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">MinIO</div>
                  <span className="fs-12 text-muted">500</span>
                </div>
              </ListGroup.Item>
            </ListGroup>
          </div>
        </Col>
        <Col>
          <div className="pt-3">
            <p className="fs-15 mb-2 me-4 fw-semibold">Rules </p>
            <ListGroup>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">Stateless</div>
                  <span className="fs-12 text-muted">20</span>
                </div>
              </ListGroup.Item>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">State full</div>
                  <span className="fs-12 text-muted">10</span>
                </div>
              </ListGroup.Item>
              <ListGroup.Item key={Math.random()}>
                <div className="d-flex flex-wrap align-items-center">
                  <div className="me-2 fw-semibold">Window</div>
                  <span className="fs-12 text-muted">10</span>
                </div>
              </ListGroup.Item>
            </ListGroup>
          </div>
        </Col>
      </div>
    </Card.Body>
  );
};

export default LicenseInfoComponent2;
