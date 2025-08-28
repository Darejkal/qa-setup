import * as React from 'react';
import { Col, Form } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import ActionDialog from 'components/Dialog/actionDialog';
import Textarea from 'components/input/Textarea';
import InputNumber2 from 'components/input/Number'
import SingleSelect from 'components/input/singleSelect';
import CaseService from 'services/caseServices';
import { getListUserIsActivated } from "services/userService";
import CaseActivitiesService from 'services/activityService';
import { timeEntryDefault, expenseEntryDefault, validateForm } from './constant';
import DatePicker from 'react-datepicker';
import { getData, getData2Layer } from 'helpers/responseServices';
import { Message } from 'components/Dialog/utils';
import { ActionType } from 'components/Dialog/constant';
import './styles.scss'

export default function TimeEntryDialog({ openDialog, onOk, onCancel, isLoading, title, type, timeObject, caseId, activityType }) {
  const dispatch = useDispatch();
  const [listUser, setListUser] = React.useState([]);
  const [listCase, setListCase] = React.useState([]);
  const [timeEntryLocal, setTimeEntryLocal] = React.useState(activityType === 'time' ? timeEntryDefault : expenseEntryDefault);
  const [errors, setErrors] = React.useState({});
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [selectedCase, setSelectedCase] = React.useState(null);
  const [selectedUser, setSelectedUser] = React.useState({});

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setTimeEntryLocal({ ...timeEntryLocal, activityDate: date.toISOString() });
  };
  const handleInputChange = (name, value) => {
    setTimeEntryLocal({ ...timeEntryLocal, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };
  const clearData = () => {
    setTimeEntryLocal(timeEntryDefault);
    setSelectedCase({});
    setSelectedUser({});
  };
  const close = () => {
    onCancel();
    setErrors({});
  };
  const onOkDialog = async () => {
    const validationResult = validateForm(timeEntryLocal, timeEntryLocal.activityType);
    const { isValid, newErrors } = validationResult;
    if (caseId) {
      timeEntryLocal.caseId = caseId;
    }
    setErrors(newErrors);
    if (!isValid) return;
    try {
      let response;
      switch (type) {
        case ActionType.Create:
          if (activityType === 'time') {
            response = await CaseActivitiesService.time.create(timeEntryLocal);
          } else if (activityType === 'expense') {
            response = await CaseActivitiesService.expense.create(timeEntryLocal);
          }
          break;
        case ActionType.Edit:
          if (timeEntryLocal.activityType === 'time') {
            response = await CaseActivitiesService.time.update(timeEntryLocal);
          } else if (timeEntryLocal.activityType === 'expense') {
            timeEntryLocal.quantity = Number(timeEntryLocal.quantity)
            response = await CaseActivitiesService.expense.update(timeEntryLocal);
          }
          break;
        default:
          break;
      }
      if (response) {
        const { isSuccess, data } = getData(response);
        if (isSuccess) {
          onOk();
          dispatch(Message.Success[type === ActionType.Create ? 'Create' : 'Edit'](title));
          close();
        } else {
          console.error("API call was successful, but isSuccess is false:", data);
          dispatch(Message.Error.Create("Failed to " + (type === ActionType.Create ? 'create' : 'update') + ". Please check the data."));
        }
      }
    } catch (error) {
      console.error("API Error:", error);
      const errorMessage = error.response?.data?.message || "An error occurred.";
      dispatch(Message.Error.Create(errorMessage));
    } finally {
      onOk();
      close();
      clearData();
    }
  };
  const fetchAllCase = async () => {
    try {
      const res = await CaseService.fetchAll();
      const { isSuccess, data } = getData2Layer(res);
      if (isSuccess) {
        const options = data.map((item) => ({
          id: item.caseId,
          value: item.caseId,
          label: item.caseName,
        }));
        setListCase(options);
      }

    } catch (err) {

    } finally {
    }
  };
  const foundItem = (array, value) => {
    return array?.find((item) => item.id === value);
  };

  React.useEffect(() => {
    const updateTimeEntryLocal = (newValues) => {
        setTimeEntryLocal(prevTimeEntryLocal => ({
            ...prevTimeEntryLocal,
            ...newValues, 
        }));
    };

    if (caseId) {
        const foundCase = foundItem(listCase, caseId);
        setSelectedCase(foundCase || {});
        updateTimeEntryLocal({ caseId });

        if (type !== ActionType.Edit) {
            updateTimeEntryLocal(activityType === 'time' ? timeEntryDefault : expenseEntryDefault);
            setSelectedUser({});
            setSelectedDate(new Date());
        } else if (timeObject) { 
          const { 
                caseActivityId, activityType, description, nonBillable, 
                rate, activityDate, userId 
            } = timeObject; 

            const newTimeEntryValues = {
                caseActivityId, activityType, description, nonBillable,
                rate, caseId, activityDate, userId,
            };

            if (activityType === 'time') {
                newTimeEntryValues.duration = timeObject.duration;
            } else {
                newTimeEntryValues.quantity = timeObject.quantity;
            }

            updateTimeEntryLocal(newTimeEntryValues);
            setSelectedDate(activityDate);
            const foundUser = foundItem(listUser, userId);
            setSelectedUser(foundUser || {});
        }
    } else if (type === ActionType.Edit && timeObject) { 
        const resultObject = {
            caseActivityId: timeObject?.caseActivityId,
            activityType: timeObject?.activityType,
            description: timeObject?.description,
            nonBillable: timeObject?.nonBillable,
            rate: timeObject?.rate,
            caseId: timeObject?.caseId,
            activityDate: timeObject?.activityDate,
            userId: timeObject?.userId,
        };
        if (timeObject?.activityType === 'time') {
            resultObject.duration = timeObject?.duration;
        } else {
            resultObject.quantity = timeObject?.quantity;
        }
        setTimeEntryLocal(resultObject);
        setSelectedDate(timeObject?.activityDate);
        const foundCase = foundItem(listCase, timeObject?.caseId);
        const foundUser = foundItem(listUser, timeObject?.userId);
        setSelectedCase(foundCase || {});
        setSelectedUser(foundUser || {});
    } else {
        updateTimeEntryLocal(activityType === 'time' ? timeEntryDefault : expenseEntryDefault);
        setSelectedCase({});
        setSelectedUser({});
        setSelectedDate(new Date());
    }
}, [timeObject, openDialog, caseId, type, activityType, listCase, listUser]); 


  React.useEffect(() => {
    const fetchUsers = async () => {
      const userList = await getListUserIsActivated();
      setListUser(userList);
    };
    fetchAllCase();
    fetchUsers();
  }, []);
  return (
    <>
      <ActionDialog
        size="lg"
        type={type}
        open={openDialog}
        title={title}
        handleConfirm={onOkDialog}
        handleCancel={close}
        isLoading={isLoading}
        confirmText="Save"
        className="custom-case-dialog"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="row gy-2">
            <Col xl={12}>
              <Form.Label>
                Description <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <Textarea
                value={timeEntryLocal?.description}
                change={(e) => handleInputChange('description', e)}
                helperText={errors?.description}
              />
            </Col>
            <Col xl={6}>
              {activityType === 'time' ? (
                <>
                  <Form.Label>
                    Duration <span style={{ color: "red" }}>*</span>
                  </Form.Label>
                  <InputNumber2
                    value={timeEntryLocal?.duration}
                    change={(value) => { handleInputChange('duration', value) }}
                    helperText={errors?.duration}
                  />
                </>
              ) : <>
                <Form.Label>
                  Quantity <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <InputNumber2
                  value={timeEntryLocal?.quantity}
                  change={(value) => { handleInputChange('quantity', value) }}
                  helperText={errors?.quantity}
                />
                {/* <Form.Control
                  value={timeEntryLocal?.quantity}
                  onChange={(e) => handleInputChange('quantity', parseFloat(e.target.value))}
                  type="number"
                  id="input-number"
                  placeholder="Number"
                  isInvalid={!!errors.quantity}
                /> */}
                {/* <Form.Control.Feedback type="invalid">
                  {errors.quantity}
                </Form.Control.Feedback> */}
              </>}
            </Col>
            <Col xl={6}>
              <Form.Label>
                Rate <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <InputNumber2
                value={timeEntryLocal?.rate}
                change={(value) => { handleInputChange('rate', value.toString()) }}
                helperText={errors?.rate}
              />
            </Col>
            <Col xl={6}>
              <SingleSelect
                title="Case"
                listOptions={listCase}
                selected={selectedCase}
                onSelect={(option) => { handleInputChange('caseId', option?.id) }}
                disabled={caseId ? true : false}
              />
            </Col>
            <Col xl={6}>
              <Form.Label>
                Date <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <DatePicker
                placeholderText='Choose Text'
                selected={selectedDate}
                onChange={handleDateChange}
                dateFormat="dd/MM/YYYY"
              />
            </Col>
            <Col xl={12}>
              <Form.Label>
                User <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <SingleSelect
                listOptions={listUser}
                selected={selectedUser}
                onSelect={(option) => { { handleInputChange('userId', option.id) } }}
                width="250px"
                helperText={errors?.user}
              />
            </Col>
            <Col xl={12}>
              <Form.Label>
                Non-billable
              </Form.Label>
              <Form.Check
                className="ms-2"
                type="checkbox"
                checked={timeEntryLocal?.nonBillable}
                onChange={(e) => handleInputChange('nonBillable', e.target.checked)}
              />
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  )
}