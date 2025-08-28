import * as React from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector.js";
import { Card, Col, Row, Button } from "react-bootstrap";
import { PATH_NAME } from "configs";
import { MENU } from "configs/menuNavbar";
import Pageheader from "components/pageheader/pageheader.jsx";
import Typography from "components/textField/typography.jsx";
import { NOTE_COLUMNS, DefaultIncident } from "../constant.jsx";
import EventListDialog from "./eventListDialog.jsx";
import { statusToString } from "../helpers.jsx";
import IncidentService from "services/incidentService";
import { getData, getIncidentEventData } from "helpers/responseServices";
import { formatDate } from "helpers/timeConvert";
import ScoreDialog from "./score.jsx";
import Notes from "./notes.jsx";
import AssignDialog from "./assignDialog.jsx";
import { USER_ROLE } from "configs/userRole.js";
import StatusDialog from "./status.jsx";
import { CLOSED } from "../constant.jsx";

const IncidentDetail = () => {
  const title = MENU.Monitoring.IncidentInformation;
  const [countNumber, setCountNumber] = React.useState(0);
  const [refresh, setRefresh] = React.useState(false);
  const [detail, setDetail] = React.useState(DefaultIncident);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get("id");
  const [openDialogEvent, setOpenDialogEvent] = React.useState(false);
  const [openScoreDialog, setOpenScoreDialog] = React.useState(false);
  const [openAssignDialog, setOpenAssignDialog] = React.useState(false);
  const [openStatusDialog, setOpenStatusDialog] = React.useState(false);
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  React.useEffect(() => {
    (async () => {
      const res = await IncidentService.getEventList({
        page: 1,
        pageSize: 20,
        id: id,
      });
      const { isSuccess, total } = getIncidentEventData(res);
      if (isSuccess) setCountNumber(total);
    })();
  }, []);
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await IncidentService.getById(id);
        const { isSuccess, errorMessage, data } = getData(res);
        if (isSuccess) setDetail(data);
      } catch (error) {
        //
      }
    };
    fetchData();
  }, [refresh]);
  const createdDate = React.useMemo(() => {
    if (!detail.start) return "";
    const formattedDate = formatDate(detail.start, "YYYY-MM-DD HH:mm:ss");
    return formattedDate;
  }, [detail.start]);
  const columns = [
    ...NOTE_COLUMNS,
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ({ row }) => (
        <div>
          <Button variant="outline-secondary" className="btn btn-icon  rounded-pill btn-wave" size="sm" onClick={() => handleDetail(row)}>
            <i className="bx bxs-edit-alt"></i>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <React.Fragment>
      <Pageheader title={title} backLink={PATH_NAME.INVESTIGATE} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <dl className="row mb-0">
                <Col xl={6}>
                  <Typography label="Rule Name" text={detail.rule_name} />
                </Col>
                <Col xl={6}>
                  <Typography label="Source IP" text={detail.source_ip} />
                </Col>
                <Col xl={6}>
                  <Typography label="Destination IP" text={detail.destination_ip} />
                </Col>
                <Col xl={6}>
                  <Typography label="Type" text={detail.type} />
                </Col>
                <Col xl={6}>
                  <Typography label="Description" text={detail.rule_description} />
                </Col>
                <Col xl={6}>
                  <Typography label="Create Date" text={createdDate} />
                </Col>
                <Col xl={6}>
                  {countNumber === 0 ? (
                    <Typography label="Event/Flow count" buttonText={`${countNumber} events`} isButton />
                  ) : (
                    <Typography label="Event/Flow count" buttonText={`${countNumber} events`} handleClick={() => setOpenDialogEvent(true)} isButton />
                  )}
                </Col>
                <Col xl={6}>
                  {canWrite() ? (
                    <Typography label="Assign to" buttonText={detail.user_name} handleClick={() => setOpenAssignDialog(true)} isButton />
                  ) : (
                    <Typography label="Assign to" text={detail.user_name} />
                  )}
                </Col>
                <Col xl={6}>
                  <Typography
                    label="Score"
                    buttonText={detail.score !== 0 ? detail.score : 0}
                    handleClick={() => setOpenScoreDialog(true)}
                    isButton
                  />
                </Col>
                <Col xl={6}>
                  {detail.status === CLOSED ? (
                    <Typography label="Reason" text={detail.close_reason} />
                  ) : (
                    <Typography label="Status" buttonText={statusToString(detail.status)} handleClick={() => setOpenStatusDialog(true)} isButton />
                  )}
                </Col>
              </dl>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Notes incidentID={id} incidentDetail={detail} />
      <EventListDialog open={openDialogEvent} handleCloseDialog={() => setOpenDialogEvent(false)} size="lg" incidentId={id} />
      <ScoreDialog
        open={openScoreDialog}
        handleCloseDialog={() => setOpenScoreDialog(false)}
        score={detail.score}
        incidentId={id}
        setRefreshIncident={() => setRefresh(!refresh)}
      />
      <AssignDialog
        open={openAssignDialog}
        closeDialog={() => setOpenAssignDialog(false)}
        incidentDetail={detail}
        setRefreshIncident={() => setRefresh(!refresh)}
      />
      <StatusDialog
        open={openStatusDialog}
        isHeader
        detailIncident={detail}
        closeDialog={() => setOpenStatusDialog(false)}
        setRefreshIncident={() => setRefresh(!refresh)}
      />
    </React.Fragment>
  );
};

export default IncidentDetail;
