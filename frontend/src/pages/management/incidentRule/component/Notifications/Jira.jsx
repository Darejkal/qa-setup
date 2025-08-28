import * as React from "react";
import _ from "lodash";
import { Form } from "react-bootstrap";
import InputEL from "components/input/Text";

export default function NotificationJira({ data, update }) {
  const errorMessage = "";
  const handleChangeValue = (event) => {
    const { name, value } = event.target;
    const notificationConfig = _.clone(data.notification_config);
    if (name === "project_key") {
      notificationConfig.jira.project_key = value;
    } else if (name === "issue_type_id") {
      notificationConfig.jira.issue_type_id = value;
    } else if (name === "issue_type_name") {
      notificationConfig.jira.issue_type_name = value;
    }
    update({
      ...data,
      notification_config: notificationConfig,
    });
  };
  React.useEffect(() => {
    if (data.id === 0) {
      const tmp = {
        project_key: "",
        issue_type_id: "",
        issue_type_name: "",
      };
      update({
        ...data,
        notification_config: {
          ...data.notification_config,
          jira: tmp,
        },
      });
    }
  }, []);

  return (
    <div style={{ marginLeft: "20px", display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex' }}>
        <Form.Label htmlFor="input-text" style={{ width: 120, paddingTop: 8 }}>Project Key</Form.Label>
        <InputEL
          style={{ flex: 1 }}
          value={data?.notification_config?.jira?.project_key}
          placeholder="Project Key"
          name="project_key"
          change={handleChangeValue}
          helperText={errorMessage}
        />
      </div>

      <div style={{ display: 'flex' }}>
        <Form.Label htmlFor="input-text" style={{ width: 120, paddingTop: 8 }}>Issue Type Name</Form.Label>
        <InputEL
          style={{ flex: 1 }}
          value={data?.notification_config?.jira?.issue_type_name}
          placeholder="Issue Type Name"
          name="issue_type_name"
          change={handleChangeValue}
          helperText={errorMessage}
        />
      </div>

      <div style={{ display: 'flex' }}>
        <Form.Label htmlFor="input-text" style={{ width: 120, paddingTop: 8 }}>Issue Type Id</Form.Label>
        <InputEL
          style={{ flex: 1 }}
          name="issue_type_id"
          value={data?.notification_config?.jira?.issue_type_id}
          placeholder="Issue Type Id"
          change={handleChangeValue}
          helperText={errorMessage}
        />
      </div>
    </div>
  );
}
