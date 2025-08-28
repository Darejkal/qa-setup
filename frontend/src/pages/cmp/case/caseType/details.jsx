import * as React from 'react';
import { Row, Card, Tab, Col, Nav, Form, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from "react-redux";
import CaseTypeFields from './caseTypeFields';
import CaseTypeWorkflow from './caseTypeWorkflow';
import Pageheader from 'components/pageheader/pageheader';
import CaseTypeService from 'services/caseTypeServiceFolder/caseTypeServices';
import Transaction from './transaction';
import WorkflowStatusService from 'services/caseTypeServiceFolder/workflowStatusServices';
import { PATH_NAME } from 'configs';
import { Message } from 'components/Dialog/utils';
import TextInput from 'components/input/WithLabel/TextInput';
import { getData } from 'helpers/responseServices';
import './styles.scss'

export default function CaseTypeDetail() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { state } = location; // Destructure state from location
  const showCancelButton = state?.showCancel ?? false;
  const [listStatus, setListStatus] = React.useState([]);
  const [caseTypeData, setCaseTypeData] = React.useState({});
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchCaseTypeById = async () => {
    setIsLoading(true);
    try {
      const caseTypeById = await CaseTypeService.getCaseTypeById(id);
      setCaseTypeData(caseTypeById);
      if (showCancelButton) {
        if (!caseTypeById?.name) {
          setHelperTextName('Choose unique name for case type');
          setIsEmpty(false)
        } else {
          setHelperTextName(null);
          setIsEmpty(true);
        }
      }
    } catch (error) {
      console.error('Error fetching case type data:', error);
    } finally {
      setIsLoading(false);
    }
  };
  React.useEffect(() => {
    fetchCaseTypeById();
    fetchAllListStatus();
  }, []);
  const fetchAllListStatus = async () => {
    const params = {
      caseTypeId: Number(id)
    }
    const listStatus = await WorkflowStatusService.getListStatus(params);
    setListStatus(listStatus);
  };
  const headings = [
    // { text: 'Case', url: PATH_NAME.BUGS },
    { text: 'Case Type', url: PATH_NAME.CASE_TYPE },
    { text: 'Case Type Detail' },
  ];
  const handleChangeCaseTypeName = async (event) => {
    if (!event || event.trim() === '') {
      setHelperTextName('Name is required.');
      return;
    }
    const payload = {
      id: Number(id),
      name: event
    }
    setIsLoading(true);
    try {
      const res = await CaseTypeService.update(payload);
      const { isSuccess, data } = getData(res)
      if (isSuccess) {
        await fetchCaseTypeById();
        return true;
      }
      return false;
    } catch (error) {
      if (error.response && error.response.status === 500) {
        dispatch(Message.Error.Create(error.response.data.message))
      }
      return false
    } finally {
      setIsLoading(false);
      setHelperTextName(null);
    }
  };
  const handleDeleteCaseType = async () => {
    try {
      const res = await CaseTypeService.delete(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        // history.goBack();
        navigate(`${PATH_NAME.CASE_TYPE}`);
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const [helperTextName, setHelperTextName] = React.useState(null);
  const [isEmpty, setIsEmpty] = React.useState(false);
  const getDisabledClass = () => {
    if (!isEmpty && showCancelButton) return 'disabled opacity-50';
  };

  return (
    <>
      <Pageheader title="" headings={headings} active />
      <Card className="custom-card">
        <Card.Header className='d-flex justify-content-between'>
          <Col xl={4}>
              <TextInput
                value={caseTypeData?.name}
                change={(event) => handleChangeCaseTypeName(event)}
                helperText={helperTextName ?? null}
                onCancel={() => {if(showCancelButton) handleDeleteCaseType()}}
              />
          </Col>
          <Col xl={4} className='d-flex flex-direction-row justify-content-end'>
            {showCancelButton && (
              <Col xl={2} className='d-flex justify-content-end'>
                <Button variant="light" onClick={handleDeleteCaseType} className="rounded-pill">
                  Cancel
                </Button>
              </Col>
            )}
            <Col xl={2} className='d-flex justify-content-end'>
              <Button variant="info" onClick={() => { window.history.back() }} className="rounded-pill">
                Back
              </Button>
            </Col>
          </Col>
        </Card.Header>
        {/* <Card.Body> */}
        <div className={getDisabledClass()}>
          <Tab.Container defaultActiveKey="first">
            <Nav variant="pills" className="nav nav-tabs tab-style-2 nav-justified mb-3 d-sm-flex d-block" id="myTab1" role="tablist" defaultActiveKey="first" style={{ width: '450px' }}>
              <Nav.Item>
                <Nav.Link eventKey="first" id="order-tab" type="button" ><i
                  className="ti ti-align-justified me-1 align-middle"></i>Fields</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="second" id="confirmed-tab" type="button" ><i
                  className="ti ti-chart-dots-3 me-1 align-middle"></i>Status</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="third" id="confirmed-tab" type="button" ><i
                  className="ri-mind-map me-1 align-middle"></i>Routing</Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content className="tab-content" id="myTabContent">
              <Tab.Pane className="tab-pane fade text-muted" id="order-tab-pane" role="tabpanel" eventKey="first"
                aria-labelledby="home-tab" tabIndex={0}>
                <CaseTypeFields caseFields={caseTypeData.fields} />
              </Tab.Pane>
              <Tab.Pane className="tab-pane fade show  text-muted" id="confirm-tab-pane" eventKey="second"
                role="tabpanel" aria-labelledby="profile-tab" tabIndex={0}>
                <CaseTypeWorkflow workflowStatus={caseTypeData?.workflow_status} onChangeStatus={fetchAllListStatus} />
              </Tab.Pane>
              <Tab.Pane className="tab-pane fade show  text-muted" id="confirm-tab-pane" eventKey="third"
                role="tabpanel" aria-labelledby="profile-tab" tabIndex={0}>
                <Transaction workflowStatus={listStatus} onCreateNew={fetchAllListStatus} />
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
          {/* </Card.Body> */}
        </div>
      </Card>
    </>
  )
}