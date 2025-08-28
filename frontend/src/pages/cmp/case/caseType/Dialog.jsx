import * as React from 'react';
import { Col, Form } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import ActionDialog from 'components/Dialog/actionDialog';
import InputEL from 'components/input/Text';
import { getData } from 'helpers/responseServices';
import CaseService from 'services/caseServices';
import CaseTypeService from 'services/caseTypeServiceFolder/caseTypeServices';
import { ActionType } from 'components/Dialog/constant';
import { Message } from 'components/Dialog/utils';

export default function DialogCaseType({ title, type, openDialog, onOk, onCancel, caseTypeData }) {

  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = React.useState(false);
  const [defaultData, setDefaultData] = React.useState({
    name: ""
  });
  const clearError = () => {

  };
  const [errors, setErrors] = React.useState('');
  const onOkDialog = async () => {
    if (!defaultData.name) {
      setErrors('Case Type Name is required.');
      return;
    }
    const formatData = {
      name: defaultData?.name,
      id: defaultData?.id
    }
    try {
      switch (type) {
        case ActionType.Create:
          await CaseTypeService.create(defaultData);
          onOk();
          dispatch(Message.Success.Create(title));
          break;
        case ActionType.Edit:
          await CaseTypeService.update(formatData);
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
    setErrors('');
    setDefaultData({
      ...defaultData,
      name: event?.target?.value
    })
  };
  const fetchById = async (id) => {
    try {
      setIsLoading(true);
      const res = await CaseTypeService.fetchById(id);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        setDefaultData({
          ...defaultData,
          name: data?.name,
          id: data?.id,
        })
      }
    } catch (err) {
      dispatch()
    } finally {
      setIsLoading(false);
    }
  }
  React.useEffect(() => {
    if (openDialog) {
      setDefaultData({ name: '' });
      if (type === ActionType.Edit) {
        const fetchCaseTypeById = async () => {
          const caseTypeById = await CaseTypeService.getCaseTypeById(caseTypeData);
          setDefaultData(caseTypeById);
          console.log(caseTypeById)
        };
        fetchCaseTypeById();
      }
    }
  }, [caseTypeData, openDialog]);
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
                change={handleNameChange}
                helperText={errors}
              />
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  )
}