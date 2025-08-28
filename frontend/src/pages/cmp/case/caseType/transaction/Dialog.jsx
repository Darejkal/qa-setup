import * as React from 'react';
import { Col, Form } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import ActionDialog from 'components/Dialog/actionDialog';
import SingleSelect from 'components/input/singleSelect';
import InputEL from 'components/input/Text';
import WorkflowDirectionService from 'services/caseTypeServiceFolder/workflowDirectionServices';
import WorkflowStatusService from 'services/caseTypeServiceFolder/workflowStatusServices';
import { ActionType } from 'components/Dialog/constant';
import { Message } from 'components/Dialog/utils';
import { validate } from './constant';

export default function DialogTransaction({ title, type, openDialog, onOk, onCancel, workflowStatus, transactionData }) {

  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const [sourceStatus, setSourceStatus] = React.useState({});
  const [destinationStatus, setDestinationStatus] = React.useState({});
  const [isCallSourceStatus, setIsCallSourceStatus] = React.useState({ source: null, isCall: false });
  const [isCallDestinationStatus, setIsCallDestinationStatus] = React.useState({ source: null, isCall: false });

  const [helpersText, setHelperText] = React.useState({
    name: '',
    sourceStatusId: '',
    destinationStatusId: ''
  });
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEnd, setIsEnd] = React.useState(false);
  const [isStart, setIsStart] = React.useState(false);
  const [defaultData, setDefaultData] = React.useState({
    name: '',
    caseTypeId: Number(id),
    sourceStatusId: null,
    destinationStatusId: null,
    directionOrder: 0,
  });
  const clearError = () => {
    setIsLoading(false);
    setDefaultData({
      caseTypeId: Number(id),
      sourceStatusId: null,
      destinationStatusId: null,
      directionOrder: 0,
      name: '',
    });
    setSourceStatus({});
    setDestinationStatus({});
    setHelperText({
      sourceStatus: '',
      destinationStatus: '',
      name: '',
    });
    setIsEnd(false);
    setIsStart(false);
  };

  const updateStatus = async (data) => {
    setIsLoading(true);
    try {
      const res = await WorkflowStatusService.update(data);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchAllListStatus();
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      let resultError = '';
      if (error.response && error.response.status === 500) {
        resultError = error.response.data.message;
        // dispatch(Message.Error.Create(error.response.data.message));

      }
      return resultError; // Ensure the function exits if there's a 500 error
    } finally {
      // setIsLoading(false);
    }
  };
  const onOkDialog = async () => {
    setIsLoading(true);
    if (!validate(defaultData, setHelperText)) {
      setIsLoading(false);
      return;
    }
    try {
      if (isCallSourceStatus.isCall) {
        const res = await updateStatus(isCallSourceStatus.source);
        console.log(res, 'res1');
        if (res) {
          console.log(res, 'res');
          dispatch(Message.Error.Create(res));
          return;
        }
      }
      if (isCallDestinationStatus.isCall) {
        const res1 = await updateStatus(isCallDestinationStatus.source);
        if (res1) {
          dispatch(Message.Error.Create(res1));
          return;
        }
      }
    } catch (error) {
      console.error("Lỗi xảy ra trong quá trình cập nhật trạng thái:", error);
      // Clear any errors or loading states
      setIsLoading(false);
      return; // Exit the function after the first try block error
    } finally {
      // setIsLoading(false);
    }

    try {
      switch (type) {
        case ActionType.Create:
          await WorkflowDirectionService.create(defaultData);
          onOk();
          dispatch(Message.Success.Create(title));
          break;
        case ActionType.Edit:
          await WorkflowDirectionService.update(defaultData);
          onOk();
          dispatch(Message.Success.Edit(title));
          break;
        default:
          break;
      }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        // onOk();
        clearError();
        dispatch(Message.Error.Create(error.response.data.message));
      } else {
        // Handle other errors here (optional)
        dispatch(Message.Error.Show(error.response?.data?.message))
      }
    } finally {
      clearError();
      setIsLoading(false);
    }
  };
  const close = () => {
    onCancel();
    clearError();
  };
  const handleClick = async (e, field) => {
    if (field === 'isStart') {
      setIsStart(e.target.checked);
      const foundSourceStatus = workflowStatus.find((item) => item.id === defaultData?.sourceStatusId);
      const valueSourceStatus = {
        caseTypeId: defaultData.caseTypeId,
        name: foundSourceStatus?.name,
        isStart: e.target.checked || false, // Use the updated isStart value
        isEnd: false,
        id: foundSourceStatus?.id,
      };
      setIsCallSourceStatus({ source: valueSourceStatus, isCall: true });
    }
    if (field === 'isEnd') {
      setIsEnd(e.target.checked);
      const foundDestinationStatus = workflowStatus.find((item) => item.id === defaultData?.destinationStatusId);
      const valueDestinationStatus = {
        caseTypeId: defaultData.caseTypeId,
        name: foundDestinationStatus?.name, //name of status
        isStart: false,
        isEnd: e.target.checked || false, // Use the updated isEnd value
        id: foundDestinationStatus?.id,
      };
      setIsCallDestinationStatus({ source: valueDestinationStatus, isCall: true });
    }
  };
  const handleChangeStatus = (option, type) => {
    const isInitialAssignment = !defaultData[`${type}StatusId`];
    if (!option || isNaN(Number(option?.id))) {
      return;
    }
    if (!isInitialAssignment) {
      const previousStatusId = defaultData[`${type}StatusId`];
      if (Number(option?.id) === previousStatusId) {
        setHelperText({
          ...helpersText,
          [`${type}StatusId`]: 'Source and Destination statuses cannot be the same.'
        });
        return;
      }
    }
    if (type === 'source' && option.id === defaultData.destinationStatusId) {
      setHelperText({
        ...helpersText,
        sourceStatusId: 'Source and Destination statuses cannot be the same.'
      });
      return;
    }
    if (type === 'destination' && option.id === defaultData.sourceStatusId) {
      setHelperText({
        ...helpersText,
        destinationStatusId: 'Source and Destination statuses cannot be the same.'
      });
      return;
    }
    setDefaultData((prevData) => ({
      ...prevData,
      [`${type}StatusId`]: Number(option?.id) || null,
    }));
    setHelperText((prevHelperText) => ({
      ...prevHelperText,
      [`${type}StatusId`]: ''
    }));
  };
  React.useEffect(() => {
    if (openDialog) {
      setDefaultData({
        caseTypeId: Number(id),
        sourceStatusId: null,
        destinationStatusId: null,
        directionOrder: 0,
      });
      if (type === ActionType.Edit) {
        console.log(transactionData, 'transactionData')
        const newDataDefault = {
          name: transactionData?.name,
          caseTypeId: Number(id),
          sourceStatusId: transactionData.sourceStatus?.id,
          destinationStatusId: transactionData.destinationStatus?.id,
          directionOrder: transactionData.directionOrder,
          id: transactionData.id,
        }
        setIsEnd(transactionData.destinationStatus?.isEnd);
        setIsStart(transactionData.sourceStatus?.isStart);
        setDefaultData(newDataDefault);
        const sourceStatusSelected = workflowStatus.find((item) => item.id === transactionData.sourceStatus?.id);
        setSourceStatus(sourceStatusSelected);
        const destinationSelected = workflowStatus.find((item) => item.id === transactionData.destinationStatus?.id);
        setDestinationStatus(destinationSelected);
      }
    }
  }, [workflowStatus, type, openDialog, transactionData])
  const isLoading1 = React.useState(true);
  return (
    <>
      <ActionDialog
        size="lg"
        type={type}
        open={openDialog}
        title={title}
        handleConfirm={onOkDialog}
        handleCancel={close}
      >
        {isLoading &&  <div class="w-100 h-100 d-flex flex-column align-items-center bg-white justify-content-center">
                <div class="spinner-border" role="status">
  <span class="sr-only">Loading...</span>
</div>
            </div>}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", filter: isLoading ? 'blur(2px)' : 'none', pointerEvents: isLoading ? 'none' : 'auto' }}>
            <div className="row gy-2">
              <Col xl={12} className='' style={{ gap: 10 }}>
                <Form.Label htmlFor="exampleInputEmail1">Name <span style={{ color: '#e6533c' }}>*</span></Form.Label>
                <InputEL
                  placeholder="Enter Name..."
                  helperText={helpersText.name}
                  value={defaultData.name}
                  change={(e) => {
                    setDefaultData((prevData) => ({ ...prevData, name: e.target.value }));
                    setHelperText((prevHelperText) => ({ ...prevHelperText, name: '' }));
                  }}
                />
              </Col>
              <Col xl={12} className='d-flex' style={{ gap: 10 }}>
                <Col xl={10} md={10}>
                  <Form.Label>From <span style={{ color: '#e6533c' }}>*</span></Form.Label>
                  <SingleSelect
                    selected={sourceStatus}
                    listOptions={workflowStatus}
                    onSelect={(option) => handleChangeStatus(option, 'source')}
                    helperText={helpersText.sourceStatusId}
                  />
                </Col>
                <Col xl={2} md={2} style={{ display: 'flex', alignItems: 'end', marginBlockEnd: '5px', marginLeft: '10px' }}>
                  <Form.Check checked={isStart} onClick={(e) => handleClick(e, 'isStart')} className='form-check-md' label="Start" />
                </Col>
              </Col>
              <Col xl={12} className='d-flex' style={{ gap: 10 }}>
                <Col xl={10} md={10}>
                  <Form.Label >To <span style={{ color: '#e6533c' }}>*</span></Form.Label>
                  <SingleSelect
                    selected={destinationStatus}
                    listOptions={workflowStatus}
                    onSelect={(option) => handleChangeStatus(option, 'destination')}
                    helperText={helpersText.destinationStatusId}
                  />
                </Col>
                <Col xl={2} md={2} style={{ display: 'flex', alignItems: 'end', marginBlockEnd: '5px', marginLeft: '10px' }}>
                  <Form.Check checked={isEnd} onClick={(e) => handleClick(e, 'isEnd')} className='form-check-md' label="End" />
                </Col>
              </Col>
            </div>
          </div>
        {/* )} */}
        
      </ActionDialog>
    </>
  )
} 