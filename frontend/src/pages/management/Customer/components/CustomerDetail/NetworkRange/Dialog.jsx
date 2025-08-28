import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import InputEL from 'components/input/Text';
import { combineText, htmlDecode, isIp, isIpAddress, isIpNetmask, isNetworkRange } from 'helpers/string';
import { useDispatch } from 'react-redux';
import { Chip } from '@mui/material';
import CustomerService from 'services/customerServices';
import AuditService from 'services/auditServices';
import { getData } from 'helpers/responseServices';
import { isParserArray } from 'helpers/parse';
import { ActionType } from 'components/Dialog/constant';
import ActionDialog from 'components/Dialog/actionDialog';
import { Message } from 'components/Dialog/utils';
import { MSG_VALID, TypeNetWork } from './constant';

export default function NetworkRangeDialog({ customer, networkRange, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [newNetworkRange, setNewNetworkRange] = useState({
    name: '',
    value: '',
    customer_id: networkRange.customerId,
  });

  const [helperTextName, setHelperTextName] = React.useState('');
  const [helperValue, setHelperValue] = React.useState('');

  const onChange = (event) => {
    clearError();
    setNewNetworkRange({
      ...newNetworkRange,
      [event.target.name]: event.target.value,
    });
  };

  const addNetwork = async (values) => {
    try {
      const res = await CustomerService.addNetworkRange(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: `Customer ${customer.name} - Network Range`,
        });
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  const editNetwork = async (values) => {
    try {
      const res = await CustomerService.editNetworkRange(values.id, values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: `Customer ${customer.name} - Network Range`,
        });
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  const validFormBeforeSave = (formatNetwork) => {
    let check = true;
    if (!formatNetwork.name.trim()) {
      setHelperTextName('Name is required.');
      check = false;
    }
    if (!valueInput && listIp.length === 0) {
      setHelperValue('Value is required.');
      check = false;
    }
    if (valueInput && !isIp(valueInput)) {
      setHelperValue('Value must be valid IP');
      check = false;
    }
    return check;
  };

  const formatValueBeforeSave = () => {
    let value;
    if (listIp.length > 0) {
      value = JSON.stringify(listIp);
    } else { value = JSON.stringify([valueInput.trim()]); }
    return value;
  };

  const onOkDialog = () => {
    if (!validFormBeforeSave(newNetworkRange)) return;
    const formatNewNetwork = {
      ...newNetworkRange,
      name: newNetworkRange.name.trim(),
      value: formatValueBeforeSave(),
    };
    if (helperTextName || helperValue) return;
    switch (type) {
      case ActionType.Create:
        addNetwork(formatNewNetwork);
        break;
      case ActionType.Edit:
        editNetwork(formatNewNetwork);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      const formatNewNetwork = {
        ...networkRange,
        name: htmlDecode(networkRange.name),
      };
      setNewNetworkRange(formatNewNetwork);
      if (isParserArray(networkRange.value)) {
        setListIp(JSON.parse(networkRange.value));
        setValueInput('');
      } else {
        setValueInput(networkRange.value);
        setListIp([]);
      }
    }
  }, [networkRange, openDialog]);

  const clearError = () => {
    setHelperTextName('');
    setHelperValue('');
  };

  const close = () => {
    onCancel();
    clearError();
  };

  const [listIp, setListIp] = React.useState([]);
  const [valueInput, setValueInput] = React.useState('');
  const isEnterInput = (e) => e.key === 'Enter' && valueInput;
  const isNotFound = (valueInput) => !listIp.find((item) => item === valueInput);
  const hasList = () => listIp.length > 0;
  const getMessage = (msg) => ({ isValid: msg === MSG_VALID, msg });
  const isValidType = (type) => Object.values(TypeNetWork).includes(type);

  const checkValid = (valueInput, type) => {
    let msg = MSG_VALID;
    if (!isValidType(type)) msg = 'This is not IP or IP invalid';

    if (hasList()) {
      const isNotExists = isNotFound(valueInput);
      if (!isNotExists) msg = `The ${type} is existed`;
      const [addr] = listIp;

      switch (type) {
        case TypeNetWork.IP:
          if (isNotExists && (isNetworkRange(addr) || isIpNetmask(addr))) msg = `The ${type} can't add to same network range or IP netmask`;
          break;
        case TypeNetWork.IP_NETMASK:
        case TypeNetWork.NETWORK_RANGE:
          if (isNotExists) msg = `The ${type} can't add to list`;
          break;
        default:
          break;
      }
    }

    return getMessage(msg);
  };

  const getTypeNetWork = (valueInput) => {
    if (isIpNetmask(valueInput)) return TypeNetWork.IP_NETMASK;
    if (isNetworkRange(valueInput)) return TypeNetWork.NETWORK_RANGE;
    if (isIpAddress(valueInput)) return TypeNetWork.IP;
    return '';
  };

  const runAddIpProcess = (valueInput) => {
    const type = getTypeNetWork(valueInput);
    const { isValid, msg } = checkValid(valueInput, type);
    if (isValid) {
      setListIp([...listIp, valueInput]);
      setValueInput('');
      setHelperValue('');
    } else {
      setHelperValue(msg);
    }
  };

  const handleEnter = (e) => isEnterInput(e) && runAddIpProcess(valueInput);

  const handleDeleteChip = (index) => {
    let val = _.clone(listIp);
    val = val.filter((_, i) => index !== i);
    setListIp(val);
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleCancel={close}
      handleConfirm={type !== ActionType.Details ? onOkDialog : null}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {newNetworkRange.name.length > 50 ? (
          <InputEL
            change={(event) => onChange(event)}
            disabled={type === ActionType.Details}
            value={newNetworkRange.name}
            label="Name"
            name="name"
            placeholder="Enter name"
            multiline
            helperText={helperTextName}
          />
        ) : (
          <InputEL
            change={(event) => onChange(event)}
            disabled={type === ActionType.Details}
            value={newNetworkRange.name}
            label="Name"
            name="name"
            placeholder="Enter Name"
            helperText={helperTextName}
          />
        )}

        <InputEL
          disabled={type === ActionType.Details}
          value={valueInput}
          placeholder="Enter multiple IP or one network range, IP netmask"
          label="Value"
          change={(event) => {
            setHelperValue('');
            setValueInput(event.target.value);
          }}
          onKeyDown={handleEnter}
          helperText={helperValue}
        />
        <div>
          {listIp.map((chip, index) => (
            <Chip
              sx={{ marginRight: '4px' }}
              key={combineText('listIp', index)}
              label={chip}
              onDelete={() => handleDeleteChip(index)}
              disabled={type === ActionType.Details}
              deleteIcon={true}
            />
          ))}
        </div>
      </div>
    </ActionDialog>
  );
}
