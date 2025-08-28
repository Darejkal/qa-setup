import React, { Fragment, useState } from "react";
import { Button, Card, Col, Form, InputGroup } from "react-bootstrap";
import desktoplogo from "assets/images/brand-logos/desktop-logo.svg";
// import desktopdarklogo from "assets/images/brand-logos/desktop-dark.png";
import { Link } from "react-router-dom";
import authService from "services/authService";
import { setSession, setUser } from "services/localStorage";
import sha512 from "crypto-js/sha512";
import { getData } from "helpers/responseServices";
import { ROLES, USER_ROLE } from "configs/userRole";
import { useDispatch } from "react-redux";
import { login } from "stores/actions/auth.action";
import { TokenKey } from "configs/tokenKey";
import { Message } from "components/Dialog/utils.js";

const Login = () => {
  const dispatch = useDispatch();

  const [passwordshow1, setpasswordshow1] = useState(false);
  const [disabledButton, setDisabledButton] = useState(false);

  const [data, setData] = React.useState({
    username: "",
    password: "",
  });

  const [validation, setValidation] = React.useState({
    userName: "",
    password: "",
  });

  const onChange = (field, value) => {
    const newFormData = {
      ...data,
      [field]: value,
    };
    const [, validationData] = validateForm(newFormData);
    setValidation({ ...validation, [field]: validationData[field] });
    setData(newFormData);
  };

  const validateForm = (data) => {
    let validation = {};
    if (data.username === "") {
      validation = { ...validation, username: "Username is required" };
    }
    if (data.password === "") {
      validation = { ...validation, password: "Password is required" };
    }

    let isValid = false;
    if (Object.keys(validation).length > 0) {
      isValid = Object.values(validation).every((e) => !e);
    } else {
      isValid = true;
    }
    return [isValid, validation];
  };

  const handleLogin = async () => {
    const [isValid, validationData] = validateForm(data);
    setValidation(validationData);
    if (!isValid) return;

    const params = {
      name: data.username,
      roleId: "1",
      password: sha512(data.password).toString(),
    };

    setDisabledButton(true);
    try {
      const response = await authService.loginWithRole(params);
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        const roleUser = ROLES.find((role) => role.value === data.user.roleId);
        const user = JSON.stringify({
          username: data.user.name,
          email: data.user.email,
          roleUser: roleUser?.label,
          id: data.user.id,
        });
        setUser("user", user);
        setSession(TokenKey.ACCESS_TOKEN, data.access_token);
        setSession(TokenKey.REFRESH_TOKEN, data.refresh_token);
        setSession(TokenKey.ENCODE_KEY, data.bta_token);
        dispatch(login(data.user.name, USER_ROLE.ADMINISTRATOR));
        dispatch(Message.Success.Show("Login Success."));
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      //
    } finally {
      setDisabledButton(false);
    }
  };

  const onEnter = (event) => {
    if (event.key === "Enter") {
      handleLogin();
    }
  };
  return (
    <Fragment>
      <div className="row justify-content-center align-items-center authentication authentication-basic h-100">
        <Col xxl={4} xl={5} lg={5} md={6} sm={8} className="col-12">
          <div className="d-flex justify-content-center" style={{ paddingBottom: "10px" }}>
            {/* <Link to={`${import.meta.env.BASE_URL}/`}>
              <img src={desktoplogo} alt="logo" className="desktop-logo" />
            </Link> */}
          </div>
          <Card className="custom-card">
            <Card.Body className="p-5">
              <p className="h3 fw-semibold mb-5 text-center">CASE Management</p>
              {/* <p className="mb-4 text-muted op-7 fw-normal text-center">
                Welcome back!
              </p> */}
              <div className="row gy-3">
                <Col xl={12}>
                  <Form.Label htmlFor="signin-username" className="form-label text-default">
                    User Name
                  </Form.Label>
                  <Form.Control
                    type="text"
                    className="form-control-lg"
                    id="signin-username"
                    placeholder="user name"
                    onKeyDown={onEnter}
                    isInvalid={!!validation.username}
                    onChange={(event) => onChange("username", event.target.value)}
                  />
                  {validation.username && <Form.Control.Feedback className="invalid-feedback">{validation.username}</Form.Control.Feedback>}
                </Col>
                <Col xl={12} className="mb-2">
                  <Form.Label htmlFor="signin-password" className="form-label text-default d-block">
                    Password
                  </Form.Label>
                  <InputGroup className="has-validation">
                    <Form.Control
                      type={passwordshow1 ? "text" : "password"}
                      className="form-control-lg"
                      id="signin-password"
                      placeholder="password"
                      isInvalid={!!validation.password}
                      onKeyDown={onEnter}
                      onChange={(event) => onChange("password", event.target.value)}
                    />
                    <Button variant="light" className="btn" onClick={() => setpasswordshow1(!passwordshow1)}>
                      <i className={`${passwordshow1 ? "ri-eye-line" : "ri-eye-off-line"} align-middle`} aria-hidden="true"></i>
                    </Button>
                    {validation.password && <Form.Control.Feedback className="invalid-feedback">{validation.password}</Form.Control.Feedback>}
                  </InputGroup>
                </Col>
                <Col xl={12} className="d-grid mt-2">
                  <Button disabled={disabledButton} className="btn btn-primary rounded-pill" onClick={handleLogin}>
                    Sign In
                  </Button>
                </Col>
                <div className="text-center">
                  <p className="fs-12 text-muted mt-3">
                    Do not have account?{" "}
                    <Link to={`${import.meta.env.BASE_URL}sign-up`} className="text-primary">
                      Sign Up
                    </Link>
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </div>
    </Fragment>
  );
};

export default Login;
