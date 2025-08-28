import * as React from "react";
import { useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { Card, Col } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import Typography from "components/textField/typography.jsx";
import sysInfoServices from "services/sysInfoServices";
import { PATH_NAME, USER_ROLE } from "configs";
import DefaultBtnWIcon from "components/Button/ButtonDefault";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import { TIME_CHECK_CONNECT } from "./constant";
import { ProgressStatusMap } from "../utils";

export default function SystemDetail() {
  const title = MENU.System.SystemDetail;
  const dispatch = useDispatch();
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [detail, setDetail] = React.useState({});
  const location = useLocation();
  const role = useSelector(roleSelector);
  const canWrite = () => {
    return role && [USER_ROLE.ADMINISTRATOR].includes(role);
  };
  const searchParams = new URLSearchParams(location.search);
  const Id = searchParams.get("id");
  React.useEffect(() => {
    const fetchData = async () => {
      if (isLoaded) {
        return;
      }
      setIsLoaded(true);
      try {
        const res = await sysInfoServices.sysInfo.fetchById(Id);
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          setDetail(ProgressStatusMap(data));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      }
    };
    fetchData();
  }, [Id, isLoaded]);

  const DisplayWithUnit = (val, unit = "") => (val ? `${val} ${unit}` : val);

  const [hasConnect, setHasConnect] = React.useState(false);
  const checkConnect = async () => {
    const params = {
      ip: detail.ip_address,
    };
    try {
      const res = await sysInfoServices.Infra.checkConnect(params);
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setHasConnect(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  // React.useEffect(() => {
  //   const intervalId = setInterval(checkConnect, TIME_CHECK_CONNECT);
  //   return () => clearInterval(intervalId);
  // }, [detail.ip_address]);

  const runAction = async (hasConnect) => {
    setHasConnect(false);
    const params = {
      ip: detail.ip_address,
      opt: {
        action: hasConnect,
        attr: "",
      },
    };
    try {
      const response = await sysInfoServices.Infra.restartStop(params);
      const { isSuccess, errorMessage } = getData(response);
      if (!isSuccess) {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  return (
    <>
      <Pageheader title={title} backLinkTitle={`Back to ${MENU.System.SystemInformation}`} backLink={PATH_NAME.MANAGEMENT_INFORMATION} />

      {/* <div style={{ display: "flex", justifyContent: "end", gap: "12px" }}>
        {canWrite() && <DefaultBtnWIcon content="Stop" disabled={!hasConnect} action={() => runAction("stop")} />}
        {canWrite() && <DefaultBtnWIcon content="Restart" disabled={!hasConnect} action={() => runAction("restart")} />}
      </div> */}

      <Col xl={12} className="mt-2">
        <Card className="custom-card">
          <Card.Body>
            <dl className="row mb-0">
              <Col xl={6}>
                <Typography label="Device Name" text={detail.state === 1 ? "Updating..." : detail.device_name} />
              </Col>
              <Col xl={6}>
                <Typography label="OS Name" text={detail.os_name} />
              </Col>
              <Col xl={6}>
                <Typography label="OS Version" text={detail.os_version} />
              </Col>
              <Col xl={6}>
                <Typography label="Release Date Of Service" text={detail.at_release} />
              </Col>
              <Col xl={6}>
                <Typography label="Version Of Service" text={detail.at_version} />
              </Col>
              <Col xl={6}>
                <Typography label="MAC Address" text={detail.state === 1 ? "Updating..." : detail.mac_address} />
              </Col>
              <Col xl={6}>
                <Typography label="IP Address" text={detail.ip_address} />
              </Col>
              <Col xl={6}>
                <Typography label="Service type" text={detail.service_type} />
              </Col>
              <Col xl={6}>
                <Typography label="CPU" text={DisplayWithUnit(detail.cpu, detail.state === 1 ? "" : "Core")} />
              </Col>
              <Col xl={6}>
                <Typography label="MEM" text={DisplayWithUnit(detail.mem, detail.state === 1 ? "" : "GB")} />
              </Col>
              <Col xl={6}>
                <Typography label="DISK" text={DisplayWithUnit(detail.disk, detail.state === 1 ? "" : "GB")} />
              </Col>
            </dl>
          </Card.Body>
        </Card>
      </Col>
    </>
  );
}
