import React, { useEffect, useMemo, useRef, useState } from "react";
import { Col, ListGroup, Card, Row, Button, FloatingLabel, Form, InputGroup } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { Link } from "react-router-dom";
import LicenseInfoComponent from "./licenseDetail";
import LicenseInfoComponent1 from "./licenseDetail1";
import LicenseServices from "services/licenseService";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import InputMultiple, { ValidatorType } from "components/input/InputMultiple";
import { ActionType } from "components/Dialog/constant";

const LicenseInformation = () => {
  const [key, setKey] = useState("");
  const [validation, setValidation] = useState("");
  const refOriginalEmails = useRef([]);
  const [license, setLicense] = useState({});
  const dispatch = useDispatch();
  const fetchLicense = async () => {
    const response = await LicenseServices.fetch();
    if (response.status === 200) {
      setLicense(response.data.data);
      refOriginalEmails.current = response?.data?.data?.emails ?? [];
    }
  };
  const activeLicense = async (data) => {
    try {
      const response = await LicenseServices.active(data);
      if (response.status === 200) {
        dispatch(Message.Success.Show("Activate Successfully."));
      } else {
        dispatch(Message.Error.Show("Activate Failed."));
      }
    } catch {
      dispatch(Message.Error.Show("Activate Failed."));
    }
  };

  const saveLicenseEmails = async (data) => {
    try {
      const response = await LicenseServices.saveEmails(data);
      if (response.status === 200) {
        dispatch(Message.Success.Show("Save Emails Successfully."));
        fetchLicense();
      } else {
        dispatch(Message.Error.Show("Save Emails Failed."));
      }
    } catch {
      dispatch(Message.Error.Show("Save Emails Failed."));
    }
  };

  useEffect(() => {
    fetchLicense();
  }, []);

  const listRules = useMemo(() => {
    if (!license || !license.Rules) return [];
    const keys = Object.keys(license.Rules);
    if (keys.length === 0) return [];
    return keys.map((key) => ({
      key: key,
      value: license.Rules[key],
    }));
  }, [license]);

  const listVolume = useMemo(() => {
    if (!license || !license.Volumes) return [];
    const keys = Object.keys(license.Volumes);
    if (keys.length === 0) return [];
    return keys.map((key) => ({
      key: key,
      value: license.Volumes[key],
    }));
  }, [license]);

  const handleKeyChange = (e) => {
    const value = e.target.value;
    setKey(value);
    if (value) {
      setValidation("");
    }
  };

  const handleActive = () => {
    if (!key) {
      setValidation("Activation Key is required.");
      return;
    }
    activeLicense({ content: key });
  };

  const handleEmailsChange = (value) => {
    setLicense((prev) => ({
      ...prev,
      emails: value,
    }));
  };

  const handleSaveEmail = () => {
    saveLicenseEmails(license.emails);
  };

  const isEmailHasChanged = useMemo(() => {
    if (!license) return false;
    const currentData = license.emails ?? [];
    if (refOriginalEmails.current.length !== currentData.length) return true;
    const originalData = JSON.stringify(refOriginalEmails.current.sort());
    const actualData = JSON.stringify(currentData.sort());
    return originalData !== actualData;
  }, [license?.emails]);

  return (
    <>
      <Pageheader title="License Management" />
      <Row>
        <Col xl={12} className="col-xl-12">
          <Card className="custom-card">
            <Card.Header>
              <Card.Title>LICENSE ACTIVATION</Card.Title>
            </Card.Header>
            <Card.Body>
              <InputGroup className="mb-3">
                <FloatingLabel controlId="floatingInput" label="Activation Key">
                  <Form.Control
                    type="text"
                    value={key}
                    placeholder="Enter activation key..."
                    onChange={handleKeyChange}
                    className={!!validation ? "is-invalid" : ""}
                  />
                  {validation && <Form.Control.Feedback className="invalid-feedback">{validation}</Form.Control.Feedback>}
                </FloatingLabel>
              </InputGroup>
              <div className="d-flex justify-content-end">
                <Button variant="primary" className="" type="button" id="button-addon2" onClick={handleActive}>
                  Activate
                </Button>
              </div>
            </Card.Body>
          </Card>
          <Card className="custom-card"></Card>
        </Col>
      </Row>
      <Row>
        <Col xl={12} className="col-xl-12">
          <Card className="custom-card">
            <Card.Header>
              <Card.Title>CURRENT LICENSE INFORMATION</Card.Title>
            </Card.Header>
            <Card.Body>
              {/* <LicenseInfoComponent /> */}
              {/* <LicenseInfoComponent1 data={license} /> */}
            </Card.Body>
            <Card.Body>
              <div className="row gy-3">
                <Col xl={4}>
                  <p className="fw-semibold text-muted mb-1">Plan </p>
                  <p className="fs-15 mb-1 fw-semibold">{license?.Plan}</p>
                </Col>
                <Col xl={4}>
                  <p className="fw-semibold text-muted mb-1">Perpetual </p>
                  <div className="ms-auto">
                    <span className={`badge bg-${license?.Perpetual ? "success" : "warning"} fs-12`}>{license?.Perpetual ? "Yes" : "No"}</span>
                  </div>
                </Col>
                <Col xl={4}>
                  <p className="fw-semibold text-muted mb-1">Trial Months </p>
                  <p className="fs-15 mb-1 fw-semibold">{license && license["Trial Months"]}</p>
                </Col>
                <div className="row py-3">
                  <Col xl={4}>
                    <p className="fw-semibold text-muted mb-1">Product</p>
                    <p className="fs-15 mb-1 fw-semibold">{license?.System}</p>
                  </Col>
                  <Col xl={4} style={{ paddingLeft: "20px" }}>
                    <p className="fw-semibold text-muted mb-1">Customer</p>
                    <p className="fs-15 mb-1 fw-semibold">{license?.Customer}</p>
                  </Col>
                </div>

                <div className=" border-block-end-dashed">
                  <p className="fs-15 mb-2 me-4 fw-semibold">Modules </p>
                  <div className="hstack gap-1">
                    {(license?.Modules ?? []).map((item) => (
                      <Link to="#" key={Math.random()}>
                        <span className="badge bg-success fs-13">{item}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <Col>
                  <div className="pt-3">
                    <p className="fs-15 mb-2 me-4 fw-semibold">Volumes </p>
                    <ListGroup>
                      {listVolume.map((item) => (
                        <ListGroup.Item key={Math.random()}>
                          <div className="d-flex flex-wrap align-items-center">
                            <div className="me-2 fw-semibold">{item.key}</div>
                            <span className="fs-12 text-muted">{item.value}</span>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </div>
                </Col>
                <Col>
                  <div className="pt-3">
                    <p className="fs-15 mb-2 me-4 fw-semibold">Rules </p>
                    <ListGroup>
                      {listRules.map((item) => (
                        <ListGroup.Item key={Math.random()}>
                          <div className="d-flex flex-wrap align-items-center">
                            <div className="me-2 fw-semibold">{item.key}</div>
                            <span className="fs-12 text-muted">{item.value}</span>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </div>
                </Col>
                <Col xl={12}>
                  <div className="pt-3">
                    <p className="fs-15 mb-2 me-4 fw-semibold">Notification E-mails </p>
                    <InputMultiple
                      change={(value) => handleEmailsChange(value)}
                      type={ActionType.Edit}
                      value={license?.emails ?? []}
                      label=""
                      validatorType={ValidatorType.EMAIL}
                      rounded
                    />
                    {isEmailHasChanged && (
                      <Button variant="primary" className="mt-3" type="button" id="button-addon2" onClick={handleSaveEmail}>
                        Save
                      </Button>
                    )}
                  </div>
                </Col>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
};
export default LicenseInformation;
