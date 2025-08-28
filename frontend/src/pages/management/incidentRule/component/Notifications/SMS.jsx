import * as React from "react";
import { Chip } from "@mui/material";
import _ from "lodash";
import InputEL from "components/input/Text";
import { Form } from "react-bootstrap";
import { PHONE_NUMBER_REGEX } from "../../constant";

export default function NotificationSMS({ data, update }) {
  const [phone, setPhone] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState("");

  const handlePhoneChange = (e) => {
    const tmpPhone = e.target.value;
    setErrorMessage("");
    setPhone(tmpPhone);
  };
  const handleAddChip = () => {
    if (data.notification_config.sms.length >= 10) {
      setErrorMessage("The maximum number of phone numbers you can add is 10.");
      return;
    }
    const tmpPhone = phone.replace(/[\s-/()]/g, "");
    if (!PHONE_NUMBER_REGEX.test(tmpPhone)) {
      if (phone === "") {
        setErrorMessage("");
      }
      setErrorMessage("The phone number is invalid");
      return;
    }
    const cloneNumbers = _.clone(data.notification_config.sms);
    const normalizedPhoneNumbers = cloneNumbers.map((num) => {
      return num.replace(/[\s-/()]/g, "");
    });
    const isMatch = normalizedPhoneNumbers.some((number) => {
      return number === tmpPhone;
    });
    if (isMatch) {
      setErrorMessage("The phone number you entered is already registered.");
      return;
    }
    const notificationConfig = _.clone(data.notification_config);
    notificationConfig.sms.push(phone);
    update({
      ...data,
      notification_config: notificationConfig,
    });

    setPhone("");
    setErrorMessage("");
  };

  const handleDeleteChip = (str) => {
    const notificationConfig = _.clone(data.notification_config);
    notificationConfig.sms = notificationConfig.sms.filter((i) => i !== str);
    update({
      ...data,
      notification_config: notificationConfig,
    });
  };
  const handleEnter = (e) => {
    if (e.keyCode === 13) {
      handleAddChip();
    }
  };
  React.useEffect(() => {
    if (data.id === 0) {
      update({
        ...data,
        notification_config: {
          ...data.notification_config,
          sms: [],
        },
      });
    }
  }, []);
  return (
    <div style={{ marginLeft: "20px", display: 'flex' }}>
      <Form.Label htmlFor="input-text" style={{ width: 120, paddingTop: 8 }}>Phone number</Form.Label>
      <div style={{ flex: 1 }}>
        <InputEL
          value={phone}
          placeholder="Type phone number and press enter to add into list"
          change={handlePhoneChange}
          onKeyDown={handleEnter}
          helperText={errorMessage}
        />
        <div style={{ paddingTop: '8px' }}>
          {data?.notification_config?.sms.map((chip) => (
            <Chip
              key={chip}
              label={chip}
              style={{ marginRight: "5px", marginBottom: "5px", whiteSpace: "nowrap", maxWidth: "410px", overflow: "hidden", textOverflow: "ellipsis" }}
              onDelete={() => handleDeleteChip(chip)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
