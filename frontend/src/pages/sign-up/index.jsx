import { Fragment, useState } from "react";
import { Button, Card, Col, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import UserService from "services/userService";
import { Message } from "components/Dialog/utils";
import { PATH_NAME } from "configs";
import Subscription from "./subscription";

import { STORAGE_KEY_VERIFIER, STORAGE_KEY_CHALLENGE } from "../Login/constant";
import { generateCodeChallenge, generateCodeVerifier } from "../Login/utils";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [err, setError] = useState({
    fullName: "",
    email: "",
    organization: "",
  });
  const [data, setData] = useState({
    plan: "free",
    fullName: "",
    email: "",
    organization: "",
  });

  const changeHandler = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const errMsg = {
      fullName: "",
      email: "",
      organization: "",
    };
    const { fullName, email, organization } = data;
    let isValid = true;
    if (!fullName?.length) {
      errMsg.fullName = "Contact Name is required";
      isValid = false;
    }
    if (!email?.length) {
      errMsg.email = "Contact E-mail is required";
      isValid = false;
    }
    if (!/^[a-zA-Z0-9_.+\-]+[\x40][a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) {
      errMsg.email = "Please input valid Contact E-mail";
      isValid = false;
    }
    if (!organization?.length) {
      errMsg.organization = "Organization is required";
      isValid = false;
    }
    setError(errMsg);

    return isValid;
  };

  const handleSignup = () => {
    const isValid = validateForm();
    if (!isValid) return;

    const payload = {
      customerName: data.fullName,
      organizationName: data.organization,
      adminEmailAddress: data.email,
      subscription: data.plan,
    };
    UserService.createTenant(payload)
      .then((res) => {
        dispatch(Message.Success.Show("Sign up success. Please check your Contact E-mail."));
        setTimeout(() => {
          navigate(PATH_NAME.LOGIN);
        }, 1000);
      })
      .catch((err) => {
        let errMessage = err.response?.data?.message || err.message;
        if (errMessage === "customerName is existing") {
          errMessage = "Contact Name is already exist.";
        }
        if (errMessage === "organizationName is existing") {
          errMessage = "Organization is already exist.";
        }
        dispatch(Message.Error.Show(errMessage));
      });
  };

  const handleLogin = () => {
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    localStorage.setItem(STORAGE_KEY_VERIFIER, codeVerifier);
    localStorage.setItem(STORAGE_KEY_CHALLENGE, codeChallenge);

    const redirect = window.location.origin + PATH_NAME.AUTH_CALLBACK;
    const identifyServer = import.meta.env.IDENTITY_SERVER_BASE;
    const clientId = import.meta.env.CLIENT_ID;
    window.location.href = `${identifyServer}/auth/login?client_id=${clientId}&code_challenge=${codeChallenge}&company=&redirect_uri=${redirect}`;
  };

  return (
    <Fragment>
      <Subscription data={data} setData={setData} />
      <div>
        <div className="row justify-content-center align-items-center">
          <Col xxl={4} xl={5} lg={5} md={6} sm={8} className="col-12">
            <Card className="custom-card">
              <Card.Body className="card-body p-5">
                <p className="h5 fw-semibold mb-2 text-center">Sign Up</p>
                <p className="mb-4 text-muted op-7 fw-normal text-center">Welcome & Join us by creating a free account !</p>
                <div className="row gy-3">
                  <Col xl={12}>
                    <Form.Label htmlFor="signup-full-name" className="text-default">
                      Contact Name
                    </Form.Label>
                    <Form.Control
                      type="text"
                      className="form-control-lg"
                      id="fullName"
                      name="fullName"
                      placeholder="Contact Name"
                      isInvalid={err.fullName?.length}
                      onChange={changeHandler}
                    />
                    {err.fullName && <Form.Control.Feedback className="invalid-feedback">{err.fullName}</Form.Control.Feedback>}
                  </Col>
                  <Col xl={12}>
                    <Form.Label htmlFor="email" className="form-label text-default">
                      Contact E-mail
                    </Form.Label>
                    <Form.Control
                      type="text"
                      className=" form-control-lg"
                      id="email"
                      name="email"
                      placeholder="Contact E-mail"
                      isInvalid={err.email?.length}
                      onChange={changeHandler}
                    />
                    {err.email && <Form.Control.Feedback className="invalid-feedback">{err.email}</Form.Control.Feedback>}
                  </Col>
                  <Col xl={12} className="mb-2">
                    <Form.Label htmlFor="organization" className="form-label text-default">
                      Organization
                    </Form.Label>
                    <Form.Control
                      type="text"
                      className=" form-control-lg"
                      id="organization"
                      name="organization"
                      placeholder="Choose an unique name for your organization"
                      isInvalid={err.organization?.length}
                      onChange={changeHandler}
                    />
                    {err.organization && <Form.Control.Feedback className="invalid-feedback">{err.organization}</Form.Control.Feedback>}
                  </Col>
                  <Col xl={12} className="d-grid mt-2">
                    <Button variant="light" className="btn btn-lg btn-primary" onClick={handleSignup}>
                      Sign up{" "}
                    </Button>
                  </Col>
                </div>
                <div className="text-center">
                  <p className="fs-12 text-muted mt-3">
                    Already have an account?{" "}
                    <a onClick={handleLogin} className="text-primary" role="button">
                      Sign In
                    </a>
                  </p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </div>
      </div>
    </Fragment>
  );
};

export default Signup;
