import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, Col, Nav, Row, Tab } from 'react-bootstrap';
import Pageheader from "components/pageheader/pageheader";
import SchedulerServices from 'services/schedulerServices';
import { getData } from 'helpers/responseServices';
import { useDispatch, useSelector } from 'react-redux';
import { roleSelector } from 'stores/selectors/auth.selector';
import { enqueueSnackbarAction } from 'stores/actions/app.action';
import { USER_ROLE } from 'configs';
import ButtonDefault from 'components/Button/ButtonDefault'
import { MENU } from 'configs/menuNavbar';
import { getDefaultScheduler, getRequestParams, getSchedulerFormFromScheduler, validate } from './helpers';
import Interval from './Interval';
import Manual from './Manual';

const UpdateTI = () => {

  const role = useSelector(roleSelector);
  const canWrite = useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [validation, setValidation] = useState();
  const [scheduler, setScheduler] = useState();
  const [schedulerForm, setSchedulerForm] = useState(getDefaultScheduler());

  const validateForm = (schedulerForm) => {
    const [isValid, validationData] = validate(schedulerForm);
    setValidation(() => validationData);
    return isValid;
  };
  const onSave = async () => {
    const isValid = validateForm(schedulerForm);
    if (!isValid) return;
    if (!scheduler) return;
    const params = getRequestParams(scheduler, schedulerForm);
    try {
      const res = await SchedulerServices.update(params);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        dispatch(enqueueSnackbarAction({ key: '1', message: 'Update Scheduler Successfully.', variant: 'success' }));
        setTimeout(() => {
          fetchScheduler();
        }, 300);
      } else dispatch(enqueueSnackbarAction({ key: '1', message: errorMessage, variant: 'error' }));
    } catch (error) {
      dispatch(enqueueSnackbarAction({ key: '1', message: error, variant: 'error' }));
    }
  };

  const setIntervalValue = (intervalValue) => {
    const nextState = { type: schedulerForm.type, value: intervalValue };
    setSchedulerForm(nextState);
    validateForm(nextState);
  };

  const setManualValue = (manualValue) => {
    setSchedulerForm(prev => ({ type: prev.type, value: manualValue }));
  };

  const fetchScheduler = async function fetchSchedulerData() {
    setIsLoading(true);
    try {
      const response = await SchedulerServices.fetch();
      if (response && response.status === 200 && response.data.code === 2000) {
        const result = response.data.data;
        setScheduler(() => ({ ...result, ref_set_list: JSON.parse(result.ref_set_list) }));
        setSchedulerForm(getSchedulerFormFromScheduler(result));
        setIsLoading(() => false);
      }
    } catch (error) {
      //
    }
  };

  useEffect(() => {
    fetchScheduler();
  }, []);

  const isShowDisplayOk = useMemo(() => {
    let isShow = true;
    const checkingForType = validation?.type;
    const checkingForInterval = schedulerForm.type === 'interval' && validation && (validation.interval?.unit || validation.interval?.value);
    const checkingForManual = schedulerForm.type === 'manual' && validation && (validation.manual?.type || validation.manual?.value);
    if (checkingForType || checkingForInterval || checkingForManual) {
      isShow = false;
    }
    return isShow;
  }, [schedulerForm.type, validation]);

  return (
    <React.Fragment>
      <Pageheader title={MENU.Settings.UpdateTI} />
      <Card className="custom-card">
        <Card.Body>
          <Tab.Container id="left-tabs-example" defaultActiveKey="first">
            <Row>
              <Col xl={3}>
                <Nav className="nav nav-tabs flex-column nav-style-5" role="tablist" defaultActiveKey="first">
                  <Nav.Item>
                    <Nav.Link href="#Interval" eventKey="first">
                      <i className="ri-home-smile-line me-2 align-middle d-inline-block"></i>Interval</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="second" href="#Manual">
                      <i className="ri-archive-drawer-line me-2 align-middle d-inline-block"></i>Manual</Nav.Link>
                  </Nav.Item>
                </Nav>
              </Col>
              <Col xl={9} style={{ display: 'flex', flexDirection: 'column', marginTop: '12px' }}>
                <Tab.Content className="tab-content">
                  <Tab.Pane className="tab-pane text-muted" id="Interval" eventKey="first"
                    role="tabpanel">
                    <Interval
                      data={schedulerForm.value}
                      setData={setIntervalValue}
                      validation={validation?.interval}
                    />
                  </Tab.Pane>
                  <Tab.Pane className="tab-pane text-muted" id="Manual" eventKey="second"
                    role="tabpanel">
                    <Manual
                      data={schedulerForm.value}
                      setData={setManualValue}
                      validation={validation?.manual
                      }
                    />
                  </Tab.Pane>
                </Tab.Content>
                {canWrite() &&
                  <div style={{ alignSelf: 'end', padding: '12px' }}>
                    <ButtonDefault
                      content='Save'
                      action={onSave}
                    />
                  </div>
                }
              </Col>
            </Row>
          </Tab.Container>
        </Card.Body>
      </Card>
    </React.Fragment>
  );
};

export default UpdateTI;
