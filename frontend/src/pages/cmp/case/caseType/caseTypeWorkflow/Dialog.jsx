import * as React from 'react';
import { Col, Form } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import ActionDialog from 'components/Dialog/actionDialog';
import InputEL from 'components/input/Text';
import TextArea from 'components/input/Textarea';
import SingleSelect from 'components/input/singleSelect';
import CaseService from 'services/caseServices';
import { ActionType } from 'components/Dialog/constant';
import { Message } from 'components/Dialog/utils';
import WorkflowStatusService from 'services/caseTypeServiceFolder/workflowStatusServices';

export default function DialogCaseTypeField({ title, type, openDialog, onOk, onCancel, statusData }) {

  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const [defaultData, setDefaultData] = React.useState({
    caseTypeId: id,
    name: '',
    isStart: false,
    isEnd: false
  });
  const [helpersText, setHelperText] = React.useState('');
  const clearError = () => {
    setHelperText('');
    setDefaultData({
      caseTypeId: Number(id),
      name: '',
      isStart: false,
      isEnd: false
    })
  };
  const onOkDialog = async () => {
    
    if (!defaultData.name) {
      setHelperText('Status Name is required.');
      return;
    }
    try {
      switch (type) {
        case ActionType.Create:
          await WorkflowStatusService.create(defaultData);
          onOk();
          dispatch(Message.Success.Create(title));
          break;
        case ActionType.Edit:
          await WorkflowStatusService.update(defaultData);
          onOk();
          dispatch(Message.Success.Edit(title));
          break;
        default:
          break;
      }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        onOk();
        clearError();
        dispatch(Message.Error.Create(error.response.data.message))
      } else {
        // Xử lý các loại lỗi khác
      }
    } finally {
      clearError();
    }
  };
  const close = () => {
    onCancel();
    clearError();
  };
  const handleNameChange = (event) => {
    setHelperText('')
    setDefaultData((prevData) => ({
      ...prevData,
      name: event.target.value,
    }));
  };
  const handleClick = (e, field) => {
    setDefaultData((prevData) => ({
      ...prevData,
      [field]: !prevData[field]
    }));
  };

  React.useEffect(() => {
    if (openDialog) {
      setDefaultData({
        caseTypeId: Number(id),
        name: '',
        isStart: false,
        isEnd: false
      });
      if (type === ActionType.Edit) {
        const newData = {
          caseTypeId: Number(id),
          name: statusData?.name,
          isEnd: statusData?.isEnd,
          isStart: statusData?.isStart,
          id: statusData?.id
        }
        setDefaultData(newData)
      }
    }
  }, [openDialog, type, statusData])
  return (
    <>
      <ActionDialog
        type={type}
        open={openDialog}
        title={title}
        handleConfirm={onOkDialog}
        handleCancel={close}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="row gy-2">
            <Col xl={12}>
            <Form.Label htmlFor="exampleInputEmail1">Name <span style={{color: '#e6533c'}}>*</span></Form.Label>
              <InputEL
                placeholder="Enter Name..."
                value={defaultData.name}
                helperText={helpersText}
                change={handleNameChange}
              />
            </Col>
            <Col xl={12} className='d-flex' style={{ gap: 10 }}>
              <Form.Label></Form.Label>
              <Form.Check checked={defaultData.isStart} onClick={(e) => handleClick(e, 'isStart')} className='form-check-md' label="Start" />
              <Form.Check checked={defaultData.isEnd} onClick={(e) => handleClick(e, 'isEnd')} className='form-check-md' label="End" />
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  )
} 