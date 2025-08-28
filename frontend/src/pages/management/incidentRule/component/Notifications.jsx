import * as React from "react";
import _ from "lodash";
import CheckBox from "components/input/CheckBox";
import { Modal } from "react-bootstrap";
import { NOTIFICATIONS, NOTIFICATION_EMAIL, NOTIFICATION_SMS, NOTIFICATION_JIRA } from "../constant";
import NotificationSMS from "./Notifications/SMS";
import NotificationEmail from "./Notifications/Email";
import NotificationJira from "./Notifications/Jira";

const updateCheckResponseType = (arr, numbers) => {
  const result = arr.map((obj) => {
    const isChecked = numbers.includes(Number(obj.value));
    return { ...obj, checked: isChecked };
  });
  return result;
};

export default function Notification({ data, update }) {
  const [notification, setNotification] = React.useState(NOTIFICATIONS);
  const handleCheckboxChange = (event) => {
    const val = Number(event.target.name);

    const updatedNotification = notification.map((item) => {
      if (item.value === val) {
        return {
          ...item,
          checked: !item.checked,
        };
      }
      return item;
    });
    setNotification(updatedNotification);

    const responseTypeOrigin = _.clone(data.response_type);
    const i = responseTypeOrigin.indexOf(val);
    if (i !== -1) {
      responseTypeOrigin.splice(i, 1);
    } else {
      responseTypeOrigin.push(val);
    }
    update({ ...data, response_type: responseTypeOrigin });
  };
  React.useEffect(() => {
    if (data) {
      const tmpNotification = updateCheckResponseType(NOTIFICATIONS, data.response_type);
      setNotification(tmpNotification);
    }
  }, [data]);
  function checkToOpen(value) {
    switch (value) {
      case NOTIFICATION_SMS:
        return <NotificationSMS data={data} update={update} />;
      case NOTIFICATION_EMAIL:
        return <NotificationEmail data={data} update={update} />;
      case NOTIFICATION_JIRA:
        return <NotificationJira data={data} update={update} />;
      default:
        return null;
    }
  }
  return (
    <>
      <div style={{ marginBottom: "10px" }}>
        <Modal.Title as="h5">Notification</Modal.Title>
        <div style={{ marginTop: '8px' }}>Choose the notification(s) to make when an event triggers this rule</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {notification.map((item) => (
          <div key={item.id}>
            <CheckBox name={item.value} onChange={handleCheckboxChange} label={item.text} checked={item.checked} />
            {item.checked && checkToOpen(item.value)}
          </div>
        ))}
      </div>
    </>
  );
}
