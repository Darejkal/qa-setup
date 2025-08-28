import React from "react";
import InputEL from "components/input/Text";
import DialogCustom from "components/Dialog/basicDialog";
import sha512 from "crypto-js/sha512";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { useDispatch } from "react-redux";
import UserService from "services/userService";
import { regexPhoneNumber } from "helpers/string";
import { getData, getData2Layer } from "helpers/responseServices";
import { getUser, setUser } from "services/localStorage";
import { useNavigate } from "react-router-dom";

export default function DialogEditProfile({ openDialog, onOk, onCancel }) {
  const [errorPhoneMessage, setErrorPhoneMessage] = React.useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isChangingPassword, setIsChangingPassword] = React.useState(false);
  const myAccount = JSON.parse(getUser());

  const refInitData = React.useRef({});
  const [data, setData] = React.useState({});
  const [validation, setValidation] = React.useState({});
  const validForm = (data) => {
    if (data.phone === null || data.phone === "") {
      return true;
    }

    if (!regexPhoneNumber(data.phone)) {
      setErrorPhoneMessage("Phone is invalid.");
      return false;
    }
    return true;
  };
  const validateForm = (formState) => {
    let validation = {};
    if (formState.phone === null) {
      return validation;
    }
    if (!regexPhoneNumber(formState.phone)) {
      setErrorPhoneMessage("Phone is invalid.");
    }
    return [validation];
  };
  const fetchByIdAcc = async () => {
    try {
      const res = await UserService.getProfile(myAccount.id);
      const { data, isSuccess, errorMessage } = getData2Layer(res);
      if (isSuccess) {
        setData(data);
      }
    } catch (error) {
    } finally {
    }
  };

  React.useEffect(() => {
    if (openDialog) {
      fetchByIdAcc();
    }
  }, [openDialog]);

  const editUser = async (values) => {
    if (values === null) {
      return;
    }
    const res = await UserService.updateProfile(values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      onOk();
      setIsChangingPassword(false);
      dispatch(enqueueSnackbarAction({ key: "1", message: "Update Profile Success.", variant: "success" }));
    } else dispatch(enqueueSnackbarAction({ key: "1", message: errorMessage, variant: "error" }));
  };

  const onOkDialog = () => {
    if (!validForm(data)) return;
    const formatValue = {
      emailAddress: data.emailAddress,
      firstName: data.firstName,
      middleName: data.middleName,
      lastName: data.lastName,
      phone: data.phone,
      userId: data.userId,
      // userame: data.userId
    };
    editUser(formatValue);
    // editUser1(formatValue);
  };

  const clearError = () => {
    setErrorPhoneMessage("");
    setValidation({});
    setData(refInitData.current);
  };

  const close = () => {
    onCancel();
    setIsChangingPassword(false);
    clearError();
  };

  const onchangeEmail = (value) => {
    const newData = { ...data, email: value };
    const [, validationData] = validateForm(newData);
    setValidation({ ...validation, email: validationData.email });
    setData(newData);
  };
  const handlePasswordChange = () => {
    const company = myAccount.company;
    const email = myAccount.email;
    window.location.href = `${import.meta.env.IDENTITY_SERVER_BASE}/auth/change-password?company=${company}&email=${email}`;
  };
  return (
    <DialogCustom open={openDialog} title="Update Profile" handleConfirm={onOkDialog} handleCancel={close} confirmText="Save">
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL value={data.userName} disabled={true} label="User Name *" />
        <InputEL
          change={(event) => onchangeEmail(event.target.value.trim())}
          value={data.emailAddress}
          label="Email *"
          name="email"
          placeholder="Enter Email "
          disabled={true}
        />
        <InputEL
          value={data.firstName}
          label="First Name"
          placeholder="Enter First Name..."
          change={(event) => {
            setData({ ...data, firstName: event.target.value });
          }}
        />
        <InputEL
          value={data.middleName}
          label="Middle Name"
          placeholder="Enter Middle Name..."
          change={(event) => {
            setData({ ...data, middleName: event.target.value });
          }}
        />
        <InputEL
          value={data.lastName}
          label="Last Name"
          placeholder="Enter Last Name..."
          change={(event) => {
            setData({ ...data, lastName: event.target.value });
          }}
        />
        <InputEL
          value={data.phone}
          change={(event) => {
            setErrorPhoneMessage("");
            setData({ ...data, phone: event.target.value });
          }}
          label="Phone Number"
          placeholder="Enter Phone Number..."
          helperText={errorPhoneMessage}
        />
        <div style={{ float: "right", cursor: "pointer", fontSize: "13px", color: "#014897" }} onClick={handlePasswordChange}>
          Change password
        </div>
      </div>
    </DialogCustom>
  );
}
