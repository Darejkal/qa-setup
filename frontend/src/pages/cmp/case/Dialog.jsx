import * as React from "react";
import { Col, Form } from "react-bootstrap";
import { useDispatch } from "react-redux";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import TextArea from "components/input/Textarea";
import SingleSelect from "components/input/singleSelect";
import { NEW_PRIORITY, foundListUser } from "configs/commonConfigs";
import { getUser } from "services/localStorage";
import { getListUserIsActivated } from "services/userService";
import CaseService from "services/caseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { getData, getData2Layer } from "helpers/responseServices";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";
import ContactService from "services/contactService";
import DatePicker from "react-datepicker";
import { CASE_DEFAULT, formatCaseData } from "./constant";
import { foundItem } from "configs/commonConfigs";

const myAccount = JSON.parse(getUser());

export default function DialogCase({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  caseData,
  parentCaseId,
}) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = React.useState(false);
  const [listUser, setListUser] = React.useState([]);
  const [listContact, setListContact] = React.useState([]);
  const [selectedAssign, setSelectedAssign] = React.useState(null);
  const [selectedClient, setSelectedClient] = React.useState(null);
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [errors, setErrors] = React.useState({
    errorName: false,
    errorCaseType: false,
  });
  const [helperTexts, setHelperTexts] = React.useState({
    name: "",
    caseType: "",
  });
  const [defaultData, setDefaultData] = React.useState(CASE_DEFAULT);
  const [caseTypeOptions, setCaseTypeOptions] = React.useState([]);
  const [caseTypeSelected, setCaseTypeSelected] = React.useState(null);
  const [parentCaseOptions, setParentCaseOptions] = React.useState([]);
  const [parentCaseSelected, setParentCaseSelected] = React.useState(null);

  const validateForm = (formData) => {
    const newErrors = { ...errors };
    const newHelperTexts = { ...helperTexts };
    let isValid = true;
    if (!formData.caseName) {
      isValid = false;
      newErrors.name = true;
      newHelperTexts.name = "Name is required.";
    }

    if (!formData.caseTypeId) {
      isValid = false;
      newErrors.caseType = true;
      newHelperTexts.caseType = "Case type is required.";
    }

    setErrors(newErrors);
    setHelperTexts(newHelperTexts);
    return isValid;
  };

  const onOkDialog = async () => {
    const formatCase = formatCaseData(defaultData);
    formatCase.client = selectedClient?.id;
    if (!validateForm(formatCase)) return;
    // return;
    try {
      switch (type) {
        case ActionType.Create:
          const create = await CaseService.create(formatCase);
          onOk(create.data.data);
          dispatch(Message.Success.Create(title));
          break;
        case ActionType.Edit:
          const update = await CaseService.update(formatCase);
          onOk(update.data.data);
          dispatch(Message.Success.Edit(title));
          break;
        default:
          break;
      }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        onOk();
        clearError();
        dispatch(Message.Error.Create(error.response.data.message));
      } else {
        dispatch(Message.Error.Create(error.response.data.message));
      }
    } finally {
    }
  };
  const close = () => {
    onCancel();
    clearError();
  };
  const handleChangeAssign = (selectedOption) => {
    setDefaultData((prevData) => ({
      ...prevData,
      assign: selectedOption ? { userId: selectedOption.id } : null,
    }));
  };

  const clearError = () => {
    setErrors({ errorName: false, errorCaseType: false });
    setHelperTexts({ name: "", caseType: "" });
  };
  const fetchById = async (id) => {
    try {
      setIsLoading(true);
      const [res, getDropdownOptions] = await Promise.all([
        CaseService.fetchById(id),
        fetchDropdownOptions(id),
      ]);
      setIsLoading(false);
      const { isSuccess, data } = getData2Layer(res);
      if (isSuccess) {
        const formatData = formatCaseData(data);
        setDefaultData(formatData);
        setSelectedDate(formatData?.dueDate);
        setSelectedClient(foundClient(formatData?.client));
        setSelectedAssign(foundListUser(listUser, data?.assign?.userId));
        const selectedCaseType = getDropdownOptions.caseTypeOptions?.find(
          (type) => type.id === data?.caseType.id
        );
        setCaseTypeSelected(selectedCaseType);
        const selectedParentCase = getDropdownOptions.caseOptions?.find(
          (c) => c.id === data.parentCaseId
        );
        setParentCaseSelected(selectedParentCase);
      }
    } catch (error) {
      dispatch(Message.Error.Show(error));
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (openDialog) {
      setDefaultData({ ...CASE_DEFAULT });
      setCaseTypeSelected(null);
      setParentCaseSelected(null);
      setSelectedAssign(null);
      if (type === ActionType.Edit) {
        fetchById(caseData?.id);
      } else {
        fetchDropdownOptions();
      }
    }
  }, [caseData, openDialog, type]);
  const handleNameChange = (val) => {
    setErrors({
      ...errors,
      name: false,
    });
    setHelperTexts({
      ...errors,
      name: "",
    });
    setDefaultData({
      ...defaultData,
      caseName: val?.target?.value,
    });
  };

  const fetchDropdownOptions = async (caseId) => {
    try {
      const [getCaseTypes, getCases] = await Promise.all([
        CaseTypeService.fetchAll(),
        CaseService.fetchAll({ excludedCaseId: caseId }),
      ]);
      const { data: caseTypeData } = getData(getCaseTypes);
      const caseTypeOptions = caseTypeData.map((type) => ({
        id: type.id,
        value: type.id,
        label: type.name,
      }));
      setCaseTypeOptions(caseTypeOptions);
      const cases = getCases.data;
      const caseOptions = cases.map((c) => ({
        id: c.caseId,
        value: c.caseId,
        label: c.caseName,
      }));
      setParentCaseOptions(caseOptions);
      if (parentCaseId) {
        const selectedParentCase = caseOptions.find(
          (c) => c.id === parentCaseId
        );
        setParentCaseSelected(selectedParentCase);
        setDefaultData({
          ...CASE_DEFAULT,
          parentCaseId: selectedParentCase.id,
        });
      }
      return {
        caseTypeOptions,
        caseOptions,
      };
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };
  const foundClient = (clientName) => {
    return listContact.find((contact) => contact.fullName === clientName);
  };
  const handleCaseTypeChange = (value) => {
    setCaseTypeSelected(value);
    setDefaultData({
      ...defaultData,
      caseTypeId: value?.id,
    });
  };

  const handleParentCaseChange = (value) => {
    setParentCaseSelected(value);
    setDefaultData({
      ...defaultData,
      parentCaseId: value?.id,
    });
  };
  const fetchAllContacts = async () => {
    try {
      const res = await ContactService.getContacts();
      setListContact(res);
    } catch (err) {
      console.log(err);
    }
  };
  React.useEffect(() => {
    const fetchUsers = async () => {
      const userList = await getListUserIsActivated();
      setListUser(userList);
    };
    fetchUsers();
    fetchAllContacts();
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
        className="custom-case-dialog"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="row gy-2">
            <Col xl={12}>
              <Form.Label>
                Name <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <InputEL
                placeholder="Enter Name..."
                value={defaultData.caseName}
                helperText={helperTexts.name}
                change={handleNameChange}
              />
            </Col>
            <Col xl={12}>
              <Form.Label>
                Case Type <span style={{ color: "red" }}>*</span>
              </Form.Label>
              <SelectionAutoComplete
                value={caseTypeSelected}
                options={caseTypeOptions}
                onChange={handleCaseTypeChange}
                helperText={helperTexts.caseType}
                menuPlacement="bottom"
              />
            </Col>
            <Col xl={12}>
              <Form.Label>Assign</Form.Label>
              <SingleSelect
                listOptions={listUser}
                selected={selectedAssign}
                onSelect={handleChangeAssign}
                width="250px"
                helperText={helperTexts.assign}
                isClearable={true}
              />
            </Col>
            <Col xl={12}>
              <SelectionAutoComplete
                disabled={!!parentCaseId}
                label="Parent Case"
                value={parentCaseSelected}
                options={parentCaseOptions}
                onChange={handleParentCaseChange}
                isClearable={true}
              />
            </Col>
            <Col xl={6}>
              <Form.Label>Priority</Form.Label>
              <SingleSelect
                listOptions={NEW_PRIORITY}
                selected={foundItem(NEW_PRIORITY, defaultData?.priority)}
                onSelect={(option) => setDefaultData({ ...defaultData, priority: option?.value })}
                width="250px"
                isClearable={true}
              />
            </Col>
            <Col xl={6}>
              <Form.Label>Due Date</Form.Label>
              <DatePicker
                onChange={(date) => {
                    setDefaultData({ ...defaultData, dueDate: date });
                    setSelectedDate(date)
                  }
                }
                selected={selectedDate}
                dateFormat="dd/MM/YYYY"
              />
            </Col>
            <Col xl={12}>
              <Form.Label>Client</Form.Label>
              <SingleSelect
                listOptions={listContact}
                selected={selectedClient}
                onSelect={(option) => {
                  setSelectedClient(option);
                  setDefaultData({ ...defaultData, client: option?.id });
                }}
                width="250px"
                helperText={helperTexts.assign}
                isClearable={true}
              />
            </Col>
            <Col xl={12}>
              <Form.Label>Description</Form.Label>
              <TextArea
                placeholder="Description"
                value={defaultData.description}
                change={(val) =>
                  setDefaultData({ ...defaultData, description: val })
                }
                maxLength={1000}
              />
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  );
}
