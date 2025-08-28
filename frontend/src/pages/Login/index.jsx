import React, { Fragment, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Card, Col, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { PATH_NAME } from "configs/pathName";
import { STORAGE_KEY_VERIFIER, STORAGE_KEY_CHALLENGE } from "./constant";
import { generateCodeChallenge, generateCodeVerifier } from "./utils";

const Login = () => {
  const [searchParams] = useSearchParams();

  const handleLogin = () => {
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    localStorage.setItem(STORAGE_KEY_VERIFIER, codeVerifier);
    localStorage.setItem(STORAGE_KEY_CHALLENGE, codeChallenge);

    const redirect = window.location.origin + PATH_NAME.AUTH_CALLBACK;
    const identifyServer = import.meta.env.IDENTITY_SERVER_BASE;
    const clientId = import.meta.env.CLIENT_ID;

    const company = searchParams.get("company") ?? "";

    window.location.href = `${identifyServer}/auth/login?client_id=${clientId}&code_challenge=${codeChallenge}&company=${company}&redirect_uri=${redirect}`;
  };

  handleLogin();

  return (
    <Fragment>
      <div className="row justify-content-center align-items-center authentication authentication-basic h-100">
        <Col xxl={4} xl={5} lg={5} md={6} sm={8} className="col-12">
          <div className="d-flex justify-content-center" style={{ paddingBottom: "10px" }}></div>
          <Card className="custom-card">
            <Card.Body className="p-5">
              <p className="h3 fw-semibold mb-5 text-center">CASE Management</p>
              <div className="row gy-3">
                <Col xl={12} className="d-grid mt-2">
                  <Button variant="primary" onClick={handleLogin}>
                    Sign in with Organization
                  </Button>
                </Col>
                <div className="text-center">
                  <p className="fs-12 text-muted mt-3">Or Do not have account?</p>
                </div>
                <Col xl={12} className="d-grid mt-2">
                  <Link to={PATH_NAME.SIGN_UP} className="btn btn-primary">
                    Sign Up
                  </Link>
                </Col>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </div>
    </Fragment>
  );
};

export default Login;
