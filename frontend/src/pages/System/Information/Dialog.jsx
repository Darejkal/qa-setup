import * as React from 'react';
import sysInfoServices from 'services/sysInfoServices';
import AuditService from 'services/auditServices';
import { useDispatch } from 'react-redux';
import debounce from 'lodash/debounce';
import InputEL from 'components/input/Text';
import SelectCustom from 'components/input/SelectionAutoComplete';
import { getData } from 'helpers/responseServices';
import { Message } from 'components/Dialog/utils';
import ActionDialog from 'components/Dialog/actionDialog';
import DialogCustom from 'components/Dialog/basicDialog';
import { AND, isIpAddress } from 'helpers/string';
import { ERRORS_DEFAULT, SERVICE_TYPE, SYSTEM_INFO_DEFAULT } from './component/constant';

export default function OperatingEdit(props) {
  const { isOpen, onClose, device, title, onSaveSuccess, type } = props;
  const [isLoading, setIsLoading] = React.useState(false);
  const [errors, setErrors] = React.useState(ERRORS_DEFAULT);
  const dispatch = useDispatch();

  const [formData, setFormData] = React.useState(SYSTEM_INFO_DEFAULT);

  React.useEffect(() => {
    if (device) {
      setFormData(device);
    }
  }, [device]);

  const onChangeDevice = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: '' });
  };
  const handleChangeValueServiceType = (value) => {
    setFormData({ ...formData, service_type: value });
  };

  const hasError = (msg) => msg !== '';
  const validBeforeSave = (data) => {
    const { ip_address } = data;
    const hasValidIP = isIpAddress(ip_address);
    const ipMsg = hasValidIP ? '' : 'IP Address is invalid';
    setErrors({ ip_address: ipMsg });
    return AND(hasValidIP);
  };
  const [isOpenProgress, setIsOpenProgress] = React.useState('');
  const handleUpdateServer = debounce(async (data) => {
    if (isLoading || !validBeforeSave(formData)) return;
    if (formData.id) {
      update(data);
    } else {
      if (await checkServerBeforeAdd()) {
        setIsOpenProgress('Processing request. Please await a few minutes.');
        return;
      }
      add(data);
    }
  }, 500);

  const add = async (data) => {
    const timeOut = setTimeout(() => {
      setIsOpenProgress('This progress will take for a long time to complete. Please come back and check later.');
      close(data, true);
      setIsLoading(false);
    }, 1000);
    try {
      setIsLoading(true);
      const res = await sysInfoServices.sysInfo.create(data);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onSaveSuccess();
        close(data, true);
        dispatch(Message.Success.Create(title));
        clearTimeout(timeOut);
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      clearTimeout(timeOut);
    } finally {
      setIsLoading(false);
      clearTimeout(timeOut);
    }
  };

  const update = async (data) => {
    const timeOut = setTimeout(() => {
      setIsOpenProgress('This progress will take for a long time to complete. Please come back and check later.');
      close(data, false);
      setIsLoading(false);
    }, 1000);
    try {
      setIsLoading(true);
      const res = await sysInfoServices.sysInfo.update(data);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onSaveSuccess();
        close(data, false);
        dispatch(Message.Success.Edit(title));
        clearTimeout(timeOut);
      } else dispatch(Message.Error.Edit(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
      clearTimeout(timeOut);
    } finally {
      setIsLoading(false);
      clearTimeout(timeOut);
    }
  };

  const checkServerBeforeAdd = async () => {
    let check = true;
    try {
      const res = await sysInfoServices.sysInfo.check();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        check = data;
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      //
    }
    return check;
  };

  const close = (data, isCreate = false) => {
    onClose();
    setFormData(device ?? SYSTEM_INFO_DEFAULT);
    setErrors(ERRORS_DEFAULT);
    if (isCreate) {
      AuditService.addACreationAudit({
        objectName: `${data.ip_address} - ${data.service_type}`,
        objectType: 'System Infomation',
      });
    } else {
      AuditService.addAModificationAudit({
        objectId: data.id,
        objectName: `${data.ip_address} - ${data.service_type}`,
        objectType: 'System Infomation',
      });
    }
  };

  const handleCancel = () => {
    onClose();
    setFormData(device ?? SYSTEM_INFO_DEFAULT);
    setErrors(ERRORS_DEFAULT);
  };

  return (
    <>
      <ActionDialog
        type={type}
        open={isOpen}
        title={title}
        handleCancel={handleCancel}
        isLoading={isLoading}
        handleConfirm={() => handleUpdateServer(formData)}
      >
        <InputEL
          value={formData.ip_address}
          name="ip_address"
          label='IP Address'
          change={(event) => onChangeDevice(event)}
          helperText={errors.ip_address}
        />
        <SelectCustom
          value={formData.service_type}
          options={SERVICE_TYPE}
          onChange={handleChangeValueServiceType}
          label="Select service type"
        />
      </ActionDialog>
      <DialogCustom
        open={!!isOpenProgress}
        title="In Progress"
        handleCancel={() => setIsOpenProgress('')}
      >
        <span style={{ fontSize: 13, color: '#19233C' }}>{isOpenProgress}</span>
      </DialogCustom>
    </>
  );
}
