import * as React from "react";
import { Chip } from "@mui/material";
import _ from "lodash";
import { regexEmail } from "helpers/string";
import InputEL from "components/input/Text";
import { Form } from "react-bootstrap";

export default function NotificationEmail({ data, update }) {
  const [email, setEmail] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState("");

  const handleEmailChange = (e) => {
    setErrorMessage("");
    setEmail(e.target.value);
  };

  const handleAddChip = () => {
    if (data.notification_config.email.length >= 10) {
      setErrorMessage("The maximum number of emails you can add is 10.");
      return;
    }

    if (!regexEmail(email)) {
      if (email === "") {
        setErrorMessage("");
      }
      setErrorMessage("The email is invalid");
      return;
    }

    if (data.notification_config.email.includes(email)) {
      setErrorMessage("The email address you entered is already registered.");
      return;
    }

    const notificationConfig = _.clone(data.notification_config);
    notificationConfig.email.push(email);
    update({
      ...data,
      notification_config: notificationConfig,
    });
    setEmail("");
    setErrorMessage("");
  };

  const handleDeleteChip = (str) => {
    const notificationConfig = _.clone(data.notification_config);
    notificationConfig.email = notificationConfig.email.filter((i) => i !== str);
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
          email: [],
        },
      });
    }
  }, []);
  return (
    <div style={{ marginLeft: "20px", display: 'flex' }}>
      <Form.Label htmlFor="input-text" style={{ width: 120, paddingTop: 8 }}>Email</Form.Label>
      <div style={{ flex: 1 }}>
        <InputEL
          value={email}
          placeholder="Type email and press enter to add into list"
          change={handleEmailChange}
          onKeyDown={handleEnter}
          helperText={errorMessage}
        />
        <div style={{ paddingTop: '8px' }}>
          {data?.notification_config?.email.map((chip) => (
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
