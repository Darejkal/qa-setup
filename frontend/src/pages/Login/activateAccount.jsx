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
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { PATH_NAME } from "configs";

const ActivateAccount = () => {
  const dispatch = useDispatch();

  const [isShowPW, setIsShowPW] = useState(false);
  const [isShowCPW, setIsShowCPW] = useState(false);
  const [disabledButton, setDisabledButton] = useState(false);

  const [data, setData] = React.useState({
    password: "",
    confirm_password: "",
  });

  const [validation, setValidation] = React.useState({
    password: "",
    confirm_password: "",
  });

  const onChange = (field, value) => {
    const newFormData = {
      ...data,
      [field]: value,
    };
    setData(newFormData);
  };

  const validateForm = (data) => {
    let validation = {};
    if (data.password === "") {
      validation = { ...validation, password: "Password is required" };
    }
    if (data.confirm_password === "") {
      validation = { ...validation, confirm_password: "Confirm Password is required" };
    }
    if (data.confirm_password !== "" && data.password !== "" && data.confirm_password !== data.password) {
      validation = {
        ...validation,
        password: "Password and Confirm Password is not match",
        confirm_password: "Password and Confirm Password is not match",
      };
    }

    let isValid = false;
    if (Object.keys(validation).length > 0) {
      isValid = Object.values(validation).every((e) => !e);
    } else {
      isValid = true;
    }
    return [isValid, validation];
  };

  const handleActive = async () => {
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
        // const roleUser = ROLES.find((role) => role.value === data.user.roleId);
        // const user = JSON.stringify({
        //   username: data.user.name,
        //   email: data.user.email,
        //   roleUser: roleUser?.label,
        //   id: data.user.id,
        // });
        // setUser("user", user);
        // setSession(TokenKey.ACCESS_TOKEN, data.access_token);
        // setSession(TokenKey.REFRESH_TOKEN, data.refresh_token);
        // setSession(TokenKey.ENCODE_KEY, data.bta_token);
        // dispatch(login(data.user.name, USER_ROLE.ADMINISTRATOR));
        dispatch(Message.Success.Show("Active Success."));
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
      handleActive();
    }
  };
  return (
    <Fragment>
      <div className="row justify-content-center align-items-center authentication authentication-basic h-100">
        <Col xxl={4} xl={5} lg={5} md={6} sm={8} className="col-12">
          {/* <div className="d-flex justify-content-center" style={{ paddingBottom: "10px" }}>
            <Link to={`${import.meta.env.BASE_URL}/`}>
              <img src={desktoplogo} alt="logo" className="desktop-logo" />
            </Link>
          </div> */}
          <Card className="custom-card">
            <Card.Body className="p-5">
              <p className="h3 fw-semibold mb-5 text-center">Active account</p>
              {/* <p className="mb-4 text-muted op-7 fw-normal text-center">Welcome back!</p> */}
              <div className="row gy-3">
                <Col xl={12} className="mb-2">
                  <Form.Label htmlFor="signin-password" className="form-label text-default d-block">
                    Password
                  </Form.Label>
                  <InputGroup className="has-validation">
                    <Form.Control
                      type={isShowPW ? "text" : "password"}
                      className="form-control-lg"
                      id="signin-password"
                      placeholder="password"
                      isInvalid={!!validation.password}
                      onKeyDown={onEnter}
                      onChange={(event) => onChange("password", event.target.value)}
                    />
                    <Button variant="light" className="btn" onClick={() => setIsShowPW(!isShowPW)}>
                      <i className={`${isShowPW ? "ri-eye-line" : "ri-eye-off-line"} align-middle`} aria-hidden="true"></i>
                    </Button>
                    {validation.password && <Form.Control.Feedback className="invalid-feedback">{validation.password}</Form.Control.Feedback>}
                  </InputGroup>
                </Col>
                <Col xl={12} className="mb-2">
                  <Form.Label htmlFor="active-confirm-password" className="form-label text-default d-block">
                    Confirm Password
                  </Form.Label>
                  <InputGroup className="has-validation">
                    <Form.Control
                      type={isShowCPW ? "text" : "password"}
                      className="form-control-lg"
                      id="active-confirm-password"
                      placeholder="Confirm Password"
                      isInvalid={!!validation.confirm_password}
                      onKeyDown={onEnter}
                      onChange={(event) => onChange("confirm_password", event.target.value)}
                    />
                    <Button variant="light" className="btn" onClick={() => setIsShowCPW(!isShowCPW)}>
                      <i className={`${isShowCPW ? "ri-eye-line" : "ri-eye-off-line"} align-middle`} aria-hidden="true"></i>
                    </Button>
                    {validation.confirm_password && (
                      <Form.Control.Feedback className="invalid-feedback">{validation.confirm_password}</Form.Control.Feedback>
                    )}
                  </InputGroup>
                </Col>
                <Col xl={12} className="d-grid mt-2">
                  <Button disabled={disabledButton} className="btn btn-primary rounded-pill" onClick={handleActive}>
                    Save Password and Activate
                  </Button>
                </Col>
              </div>
              <div class="text-center">
                <p class="fs-12 text-muted mt-3">
                  <Link className="text-primary" to={PATH_NAME.LOGIN}>
                    Go to login page
                  </Link>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </div>
    </Fragment>
  );
};

export default ActivateAccount;
