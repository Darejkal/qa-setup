import * as React from 'react';
import InputEL from 'components/input/Text';
import SelectionAutoComplete from 'components/input/SelectionAutoComplete';
import { htmlDecode, regexEmail } from 'helpers/string';
import { useDispatch } from 'react-redux';
import { getData } from 'helpers/responseServices';
import CustomerService from 'services/customerServices';
import AuditService from 'services/auditServices';
import { ActionType } from 'components/Dialog/constant';
import ActionDialog from 'components/Dialog/actionDialog';
import { Message } from 'components/Dialog/utils';
import DefaultBtnWIcon from 'components/Button/ButtonDefault';
import CustomerGroup from './components/CustomerGroup';

const noneCustomer = {
  id: null,
  label: 'None Customer Group Name',
};

export default function CustomerDialog({ customer, customerGroupList, title, type, openDialog, onOk, onCancel, fetchCustomerGroup }) {
  const dispatch = useDispatch();
  const newListCustomer = React.useMemo(() => {
    return [noneCustomer, ...customerGroupList];
  }, [customerGroupList]);
  const [newCustomer, setNewCustomer] = React.useState({
    name: '',
    groupid: null,
    email: '',
    description: '',
  });
  const selectCustomer = React.useMemo(() => {
    const findCustomer = newListCustomer.find((item) => item.id === newCustomer.groupid);
    if (findCustomer) {
      return findCustomer.label;
    }
  }, [newCustomer.groupid, customerGroupList]);

  const [errorName, setErrorName] = React.useState(false);
  const [helperTextName, setHelperTextName] = React.useState('');

  const [errorNamEmail, setErrorEmail] = React.useState(false);
  const [helperTextEmail, setHelperTextEmail] = React.useState('');

  const onChange = (event) => {
    setNewCustomer({
      ...newCustomer,
      [event.target.name]: event.target.value,
    });
  };

  const addCustomer = async (values) => {
    try {
      const res = await CustomerService.addCustomer(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: 'Customer',
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const editCustomer = async (values) => {
    try {
      const res = await CustomerService.editCustomer(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: 'Customer',
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const validForm = (formatNewCustomer) => {
    clearError();
    if (!formatNewCustomer.name) {
      if (!regexEmail(formatNewCustomer.email)) {
        setErrorEmail(true);
        setHelperTextEmail('Email is invalid.');
      }
      if (!formatNewCustomer.email) {
        setErrorEmail(true);
        setHelperTextEmail('Email is required.');
      }
      setErrorName(true);
      setHelperTextName('Name is required.');
      return false;
    }

    if (!formatNewCustomer.email) {
      setErrorEmail(true);
      setHelperTextEmail('Email is required.');
      return false;
    }
    if (!regexEmail(formatNewCustomer.email)) {
      setErrorEmail(true);
      setHelperTextEmail('Email is invalid.');
      return false;
    }
    return true;
  };

  const onOkDialog = () => {
    const formatNewCustomer = {
      ...newCustomer,
      email: newCustomer.email ? newCustomer.email.trim() : '',
      name: newCustomer.name.trim(),
      groupid: newCustomer.groupid,
    };

    if (!validForm(formatNewCustomer)) return;
    switch (type) {
      case ActionType.Create:
        addCustomer(formatNewCustomer);
        break;
      case ActionType.Edit:
        editCustomer(formatNewCustomer);
        break;
      default:
        break;
    }
  };

  React.useEffect(() => {
    if (openDialog) {
      const formatNewCustomer = {
        ...customer,
        name: htmlDecode(customer.name),
      };
      setNewCustomer(formatNewCustomer);
    }
  }, [customer, openDialog]);


  const clearError = () => {
    setErrorName(false);
    setHelperTextName('');
    setErrorEmail(false);
    setHelperTextEmail('');
  };

  const close = () => {
    onCancel();
    clearError();
  };

  const handleChangeGroupCustomer = (e) => {
    setNewCustomer({
      ...newCustomer,
      groupid: e.id,
    });
  };

  const [openDialogGroupName, setOpenDialogGroupName] = React.useState(false);

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={type !== ActionType.Details ? onOkDialog : null}
      handleCancel={close}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={(event) => onChange(event)}
          disabled={type === ActionType.Details}
          value={newCustomer.name}
          label="Name"
          name="name"
          placeholder="Enter Customer Name"
          helperText={helperTextName}
        />
        <InputEL
          change={(event) => onChange(event)}
          disabled={type === ActionType.Details}
          value={newCustomer.email}
          label="Email"
          name="email"
          placeholder="Enter Customer Email"
          helperText={helperTextEmail}
        />
        <SelectionAutoComplete
          label="Group Name"
          value={selectCustomer}
          options={newListCustomer}
          onChange={handleChangeGroupCustomer}
        />
        <div style={{ alignSelf: 'center' }}>
          <DefaultBtnWIcon
            content='To Management Group'
            action={() => setOpenDialogGroupName(true)}
          />
        </div>
        <CustomerGroup
          openDialogGroupName={openDialogGroupName}
          closeDialogGroupName={() => {
            setOpenDialogGroupName(false);
            fetchCustomerGroup();
          }}
        />
      </div>
    </ActionDialog>
  );
}
