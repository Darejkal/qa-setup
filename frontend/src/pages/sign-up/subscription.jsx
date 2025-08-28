import { FC, Fragment, useState } from "react";
import { Button, Card, Col, Nav, Row, Tab, Table } from "react-bootstrap";
import { combineText } from "helpers/string";

const Subscription = ({ data, setData }) => {
  const plans = [
    {
      name: "free",
      label: "Free trial 1 week",
      purpose: "For any Company",
      pricePerMonth: "$0",
      descriptions:
        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Iure quos debitis aliquam .",
      features: [
        {
          label: "2 Free Websites",
          enable: true,
        },
        {
          label: "1 GB Hard disk storage",
          enable: true,
        },
        {
          label: "1 Year Email support",
          enable: true,
        },
      ],
    },
    {
      name: "tiny",
      label: "Tiny",
      purpose: "For any Company",
      pricePerMonth: "$0",
      descriptions:
        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Iure quos debitis aliquam .",
      features: [
        {
          label: "2 FreeWebsites",
          enable: "true",
        },
        {
          label: "1 GBHard disk storage",
          enable: "true",
        },
        {
          label: "1 YearEmail support",
          enable: "true",
        },
      ],
    },
    {
      name: "medium",
      label: "Medium",
      purpose: "For any Company",
      pricePerMonth: "$0",
      descriptions:
        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Iure quos debitis aliquam .",
      features: [
        {
          label: "2 FreeWebsites",
          enable: "true",
        },
        {
          label: "1 GBHard disk storage",
          enable: "true",
        },
        {
          label: "1 YearEmail support",
          enable: "true",
        },
      ],
    },
    {
      name: "enterprise",
      label: "Enterprise",
      purpose: "For any Company",
      pricePerMonth: "$0",
      descriptions:
        "Lorem ipsum dolor sit amet consectetur adipisicing elit. Iure quos debitis aliquam .",
      features: [
        {
          label: "2 FreeWebsites",
          enable: "true",
        },
        {
          label: "1 GBHard disk storage",
          enable: "true",
        },
        {
          label: "1 YearEmail support",
          enable: "true",
        },
      ],
    },
  ];

  const planSelected = (plan) => {
    setData({
      ...data,
      plan,
    });
  };

  return (
    <Fragment>
      <Row className="justify-content-center mb-2">
        <Col xxl={8} xl={12} lg={12} md={12} sm={12}>
          <Tab.Container defaultActiveKey="one">
            <Col xl={12}>
              <h5 className="fw-semibold text-center">
                {" "}
                Simple Pricing For Everyone{" "}
              </h5>
              <p className="text-muted text-center">
                Choose plan that suits best for your business needs, Our plans
                scales with you based on your needs
              </p>
            </Col>
            <Col xl={12}>
              <Tab.Content className="tab-content" id="myTabContent1">
                <Tab.Pane
                  eventKey="one"
                  className="p-0 border-0"
                  id="pricing-monthly1-pane"
                  role="tabpanel"
                  aria-labelledby="pricing-monthly1"
                  tabIndex={0}
                >
                  <Row>
                    {plans.map((p, index) => (
                      <Col key={index} xxl={3} xl={6} lg={6} md={6} sm={12}>
                        <Card
                          className={`custom-card overflow-hidden ${
                            data.plan === p.name ? "border border-primary" : ""
                          }`}
                        >
                          <Card.Body className="card-body p-0">
                            <div
                              className={`px-1 py-2 ${
                                data.plan === p.name
                                  ? "bg-primary op-5"
                                  : "bg-success op-3"
                              }`}
                            ></div>
                            <div className="p-4">
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <div className="fs-18 fw-semibold">
                                  {p.label}
                                </div>
                                <div>
                                  <span
                                    className={`badge ${
                                      data.plan === p.name
                                        ? "bg-primary-transparent"
                                        : "bg-success-transparent"
                                    }`}
                                  >
                                    {p.purpose}
                                  </span>
                                </div>
                              </div>
                              <div className="fs-25 fw-bold mb-1">
                                {p.pricePerMonth}
                                <sub className="text-muted fw-semibold fs-11 ms-1">
                                  / Per Month
                                </sub>
                              </div>
                              <div className="mb-1 text-muted">
                                {p.descriptions}
                              </div>
                              <div className="fs-12 mb-3">
                                <u>Billed Monthly</u>
                              </div>
                              <ul className="list-unstyled mb-0">
                                {p.features.map((f, i) => (
                                  <li
                                    key={i}
                                    className="d-flex align-items-center mb-3"
                                  >
                                    <span className="me-2">
                                      <i
                                        className={`ri-checkbox-circle-line fs-15 ${
                                          f.enable
                                            ? "text-success"
                                            : "text-muted op-3"
                                        }`}
                                      ></i>
                                    </span>
                                    <span>{f.label}</span>
                                  </li>
                                ))}
                                <li className="d-grid">
                                  <Button
                                    variant={
                                      data.plan === p.name ? "primary" : "light"
                                    }
                                    className="btn  btn-wave"
                                    onClick={() => planSelected(p.name)}
                                  >
                                    Choose Plan
                                  </Button>
                                </li>
                              </ul>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Tab.Pane>
              </Tab.Content>
            </Col>
          </Tab.Container>
        </Col>
      </Row>
    </Fragment>
  );
};

export default Subscription;
