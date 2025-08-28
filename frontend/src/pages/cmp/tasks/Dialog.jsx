import * as React from 'react';
import { Col, Form, InputGroup } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { Message } from 'components/Dialog/utils';
import ActionDialog from 'components/Dialog/actionDialog';
import DatePicker from "react-datepicker";
import InputEL from 'components/input/Text';
import SingleSelect from 'components/input/singleSelect';
import Textarea from 'components/input/Textarea';
import { UNIT_TIME } from 'pages/management/referenceSet/constant';
import TaskService from 'services/taskService';
import MultipleSelection from "components/input/MultipleSelectionAutoComplete";
import { ActionType } from 'components/Dialog/constant';
import { getListUserIsActivated } from 'services/userService';
import { getListCase } from 'services/caseServices';
import { getUser } from "services/localStorage";
import { TASK_STATUS, PRIORITY, foundListUser, reminderList } from 'configs/commonConfigs';
import { getData2Layer } from 'helpers/responseServices';
import { TASK_DEFAULT_DATA } from './constant';

const myAccount = JSON.parse(getUser());

export default function DialogTask({ title, type, openDialog, onOk, onCancel, taskData }) {
  const dispatch = useDispatch();
  const [selectedStatus, setSelectedStatus] = React.useState(TASK_STATUS[0]);
  const [selectedPriority, setSelectedPriority] = React.useState(PRIORITY[0]);
  const [selectedCase, setSelectedCase] = React.useState({});
  const [assignedDate, setAssignedDate] = React.useState(new Date());
  const [dueDate, setDueDate] = React.useState(new Date());
  const [caseList, setCaseList] = React.useState([]);
  const [isShowBefore, setIsShowBefore] = React.useState(false);
  const [selectedReminders, setSelectedReminders] = React.useState([]);
  const [reminders, setReminders] = React.useState([]);
  const [remindersNumber, setRemindersNumber] = React.useState(0);
  const [remindersUnit, setRemindersUnit] = React.useState('');

  const [taskDefaultData, setTaskDefaultData] = React.useState(TASK_DEFAULT_DATA);
  const [listUser, setListUser] = React.useState([]);
  const [selectedAssign, setSelectedAssign] = React.useState({});
  const [errorMessage, setErrorMessage] = React.useState({
    taskName: '',
    assigns: '',
    // case: ''
  });
  const validateForm = (formData) => {
    const newHelperTexts = { ...errorMessage };
    let isValid = true;
    if (!formData.taskName) {
      isValid = false;
      newHelperTexts.taskName = 'Task name is required.';
    }

    if (formData.assigns.length === 0) {
      isValid = false;
      newHelperTexts.assigns = 'Assigned To is required.';
    }
    // if (formData.assigns.length === 0) {
    //   isValid = false;
    //   newHelperTexts.case = 'Case is required.';
    // }
    setErrorMessage(newHelperTexts);
    return isValid;
  };
  const handleDateChange = (date, name) => {
    if (date) {
      if (name === 'assignedDate') {
        setAssignedDate(date);
      } else {
        setDueDate(date);
      }
      setTaskDefaultData((prevData) => ({
        ...prevData,
        [name]: date,
      }));
    }
  };
  
  const fetchById = async (id) => {
    try {
      const res = await TaskService.fetchById(id);
      const { isSuccess, data } = getData2Layer(res);
      if (isSuccess) {
        const result = {
          taskName: data?.taskName,
          task_type: data?.task_type,
          status: data?.status,
          priority: data?.priority,
          description: data?.description,
          assignedDate: data?.assignedDate,
          dueDate: data?.dueDate,
          caseId: data?.assigns[0].caseId,
          assigns: [{
            userId: data?.assigns[0]?.userId
          }],
          reminders: data?.reminders,
          createdby: myAccount?.id,
          taskId: data.taskId,
        }
        setTaskDefaultData(result);
        const findCase = caseList.find(item => item.id === result.caseId);
        setSelectedCase(findCase)
        setSelectedAssign(foundListUser(listUser, result?.assigns[0]?.userId));
        const selectedStatus = TASK_STATUS.find(status => status.value === result.status);
        setSelectedStatus(selectedStatus);
        const priority = PRIORITY.find(priority => priority.value === result.priority);
        setSelectedPriority(priority);
      }
    } catch (error) {

    } finally {

    }
  };
  const handleChangeAssign = (selectedOption) => {
    setErrorMessage({...errorMessage, assigns: ''});
    setTaskDefaultData((prevData) => ({
      ...prevData,
      assigns: [
        { userId: selectedOption.id }
      ]
    }));

  };
  const handleChangeTask = (e, name) => {
    
    setTaskDefaultData({
      ...taskDefaultData,
      [name]: e.target.value
    })
  };
  const handleDescriptionChange = (val) => {
    setTaskDefaultData({
      ...taskDefaultData,
      description: val
    })
  };
  const handleSelectChange = (option, name) => {
    setTaskDefaultData({
      ...taskDefaultData,
      [name]: option.value
    })
  };
  const onOkDialog = async () => {
    const defaultData = { ...taskDefaultData, reminders: reminders };
    if (!validateForm(defaultData)) return;
    try {
      switch (type) {
        case ActionType.Create:
          await TaskService.create(defaultData)
          onOk();
          dispatch(Message.Success.Create(title));
          break;
        case ActionType.Edit:
          await TaskService.update(defaultData);
          onOk();
          dispatch(Message.Success.Edit(title));
          break;
        default:
          break;
      }
    } catch (err) {

    } finally {

    }
  };
  
  const handleChangeReminder = (value) => {
    setIsShowBefore(true);
    setSelectedReminders(value);
    setReminders(
      value.map((reminder) => ({
        type: reminder.label,
        before: remindersNumber,
        unit: remindersUnit,
      }))
    );
  };

  const handleChangeNumber = (event) => {
    setRemindersNumber(event.target.value);
    setReminders(
      reminders.map((reminder) => ({
        ...reminder,
        before: event.target.value,
      }))
    );
  };

  const handleSelectUnit = (option) => {
    setRemindersUnit(option.value);
    setReminders(
      reminders.map((reminder) => ({
        ...reminder,
        unit: option.value,
      }))
    );
  };
  const clearError = () => {
    setErrorMessage({})
    setAssignedDate(new Date());
    setDueDate(new Date());
    setSelectedAssign({});
    setSelectedCase({});
    setSelectedStatus({});
    setSelectedPriority({});
  };
  const close = () => {
    onCancel();
    clearError();
  };
  React.useEffect(() => {
    const fetchCases = async () => {
      const caseList = await getListCase();
      setCaseList(caseList);
    };
    fetchCases();
  }, []);
  React.useEffect(() => {
    const fetchUsers = async () => {
      const userList = await getListUserIsActivated();
      setListUser(userList);
    };
    fetchUsers();
  }, []);

  React.useEffect(() => {
    if (openDialog) {
      setTaskDefaultData(TASK_DEFAULT_DATA);
      clearError();
      if (type === ActionType.Edit) {
        fetchById(taskData.taskId)
      }
    }
  }, [taskData, openDialog, type]);
  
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
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="row gy-2">
            <Col xl={12}>
              <Form.Label>Task Name <span style={{color: 'red'}}>*</span></Form.Label>
              <InputEL helperText={errorMessage.taskName} value={taskDefaultData.taskName} change={(e) => { handleChangeTask(e, 'taskName');  setErrorMessage({...errorMessage, taskName: ''});}} placeholder="Enter Name..." />
            </Col>
            <Col xl={12}>
              <InputEL value={taskDefaultData.task_type} change={(e) => handleChangeTask(e, 'task_type')} label='Task Type' placeholder="Enter Task Type..." />
            </Col>
            <Col xl={6}>
              <Form.Label>Status</Form.Label>
              <SingleSelect
                listOptions={TASK_STATUS}
                selected={selectedStatus}
                width="250px"
                onSelect={(value) => {
                  handleSelectChange(value, 'status');
                  setSelectedStatus(value)
                }}
              />
            </Col>
            <Col xl={6}>
              <Form.Label>Priority</Form.Label>
              <SingleSelect
                listOptions={PRIORITY}
                selected={selectedPriority}
                width="250px"
                onSelect={(value) => {
                  handleSelectChange(value, 'priority');
                  setSelectedPriority(value)
                }}
              />
            </Col>
            <Col xl={12}>
              <Form.Label>Description</Form.Label>
              <Textarea value={taskDefaultData.description} change={handleDescriptionChange} />
            </Col>
            <Col xl={6}>
              <Form.Label>Assigned Date</Form.Label>
              <div className="form-group">
                <InputGroup className='flex-nowrap'>
                  <InputGroup.Text className="text-muted"> <i className="ri-calendar-line"></i> </InputGroup.Text>
                  <DatePicker
                    selected={assignedDate}
                    onChange={(e) => handleDateChange(e, 'assignedDate')}
                    timeInputLabel="Time:"
                    dateFormat="yy/MM/dd h:mm aa"
                    placeholderText='Choose date and time'
                    showTimeInput
                  />
                </InputGroup>
              </div>
            </Col>
            <Col xl={6}>
              <Form.Label>Due Date</Form.Label>
              <div className="form-group">
                <InputGroup className='flex-nowrap'>
                  <InputGroup.Text className="text-muted"> <i className="ri-calendar-line"></i> </InputGroup.Text>
                  <DatePicker
                    selected={dueDate}
                    onChange={(e) => handleDateChange(e, 'dueDate')}
                    timeInputLabel="Time:"
                    dateFormat="yy/MM/dd h:mm aa"
                    placeholderText='Choose date and time'
                    showTimeInput
                  />
                </InputGroup>
              </div>
            </Col>
            <Col xl={6}>
              <Form.Label>Case </Form.Label>
              <SingleSelect
                listOptions={caseList}
                selected={selectedCase}
                width="250px"
                onSelect={(value) => {
                  handleSelectChange(value, 'caseId');
                  setSelectedCase(value);
                  setErrorMessage({...errorMessage, case: ''});
                }}
                // errorMessage={!!errorMessage.case}
                // helperText={errorMessage.case}
              />
            </Col>
            <Col xl={6}>
              <Form.Label>Assigned To <span style={{color: 'red'}}>*</span></Form.Label>
              <SingleSelect
                listOptions={listUser}
                selected={selectedAssign}
                onSelect={handleChangeAssign}
                width="250px"
                helperText={errorMessage?.assigns}
                error={!!errorMessage?.assigns}
              />
            </Col>
            {/* <Col xl={6}>
              <InputEL label="Request By" disabled value={myAccount.email} />
            </Col>
            <Col xl={6}>
            <Form.Label>Weight</Form.Label>
              <Form.Control type='number' min={1} max={10} />
            </Col> */}

            <Col xl={12}>
              <Form.Label>Collection of reminders</Form.Label>
              <MultipleSelection
                value={selectedReminders}
                options={reminderList}
                onChange={(value) => handleChangeReminder(value)}
                onDelete={(value) => handleDeleteREminder(value)}
                placeholder="Reminder" />
              {isShowBefore && (
                <div className='my-3' style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span className="fw-bold">Before</span>
                  <Col xl={6} lg={6} md={6} sm={12}>
                    <Form.Control value={remindersNumber} name="beforePopup" onChange={handleChangeNumber} type="number" id="input-number" placeholder="Number" />
                  </Col>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <p className="fw-semibold mb-0">Unit:</p>
                  </div>
                  <SingleSelect name="popupUnit" value={remindersUnit} listOptions={UNIT_TIME} onSelect={(option) => handleSelectUnit(option, 'popupUnit')} />
                </div>
              )}
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  )
}