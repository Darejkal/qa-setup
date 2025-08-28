import * as React from "react";
import { Col, Form } from "react-bootstrap";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import TextArea from "components/input/Textarea";
import ContactService from "services/contactService";
import DateTimeFieldCustom from "components/input/DateTimeField";
import Repeat from "./repeat";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import { ActionType } from "components/Dialog/constant";

dayjs.extend(utc);

export default function ActivityDialog({
  data,
  isOpen,
  onOk,
  onCancel,
  caseObject,
}) {
  const [listContact, setListContact] = React.useState([]);
  const [errorEndDate, setErrorEndDate] = React.useState();
  const [selectedClient, setSelectedClient] = React.useState([]);
  const [helperTexts, setHelperTexts] = React.useState({
    title: "",
    startTime: null,
    endTime: null,
  });
  const [defaultData, setDefaultData] = React.useState({
    title: "",
    startTime: new Date(),
    endTime: dayjs().add(4, 'hour').toDate(),
    allDay: false,
    repeat: false,
    attendees: [],
    location: "",
    description: "",
    sendReminder: false,
    frequency : 1,
    every: 1,
    caseId: caseObject?.caseId,
  });

  const onOkDialog = () => {
    console.log(defaultData);
    const newHelperTexts = { title: "", startTime: "", endTime: "" };
    let isValid = true;
    setErrorEndDate(false)
    if (!defaultData.title) {
      isValid = false;
      newHelperTexts.title = "Name is required.";
    }
    if (!defaultData.startTime) {
      isValid = false;
      newHelperTexts.startTime = "Start time is required.";
    }

    if (!defaultData.endTime) {
      isValid = false;
      newHelperTexts.endTime = "End time is required.";
    }

    if (defaultData.endTime && defaultData.endTime <= defaultData.startTime) {
      isValid = false;
      setErrorEndDate(true)
      newHelperTexts.endTime = "End time must be greater than start time.";
    }

    setHelperTexts(newHelperTexts);

    if (isValid) {
      const data4Save = { ...defaultData };
      delete data4Save.className;
      onOk(data4Save);
    }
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
    if (data) {
      setDefaultData({
        ...data,
        startTime: dayjs.utc(data.startTime).toDate(),
        endTime: dayjs.utc(data.endTime).toDate(),
      });
      setSelectedClient(data.attendees);
    }
  }, [data]);

  React.useEffect(() => {
    fetchAllContacts();
  }, []);
  React.useEffect(() => {
    if (data && data.attendees && data.attendees.length > 0) {
      const selected = listContact.filter((item) => data.attendees.includes(item.id));
      setSelectedClient(selected);
    }
  }, [data, listContact])

  return (
    <ActionDialog
      size="lg"
      type={defaultData.id ? ActionType.Edit : ActionType.Create}
      open={isOpen}
      title={"Event"}
      handleConfirm={onOkDialog}
      handleCancel={onCancel}
      className="custom-dialog"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Form.Label>
              Title <span style={{ color: "red" }}>*</span>
            </Form.Label>
            <InputEL
              placeholder="Enter Title..."
              value={defaultData.title}
              helperText={helperTexts.title}
              change={(ev) => setDefaultData({ ...defaultData, title: ev.target.value })}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>
              Start Time <span style={{ color: "red" }}>*</span>
            </Form.Label>
            <DateTimeFieldCustom
              dateTimeValue={dayjs.utc(defaultData.startTime)}
              maxDate={null}
              handleChange={(date) =>
                setDefaultData({ ...defaultData, startTime: date })
              }
              errDate={helperTexts.startTime}
            />
          </Col>
          <Col xl={12}>
            <Form.Label>
              End Time <span style={{ color: "red" }}>*</span>
            </Form.Label>
            <div className="flex-grow-1">
              <DateTimeFieldCustom
                errDate={helperTexts.endTime}
                dateTimeValue={dayjs.utc(defaultData.endTime)}
                maxDate={null}
                handleChange={(date) =>
                  setDefaultData({ ...defaultData, endTime: date })
                }
              />
              {errorEndDate && <p className="error-message">{helperTexts.endTime}</p>}
            </div>
          </Col>
          <Col xl={12}>
            <Form.Check
              type="checkbox"
              label="All Day"
              checked={defaultData.allDay}
              onChange={(e) =>
                setDefaultData({ ...defaultData, allDay: e.target.checked })
              }
            />
          </Col>
          <Col xl={12}>
            <Form.Check
              type="checkbox"
              label="Send Reminder"
              checked={defaultData.sendReminder}
              onChange={(e) =>
                setDefaultData({ ...defaultData, sendReminder: e.target.checked })
              }
            />
          </Col>
          <Repeat defaultData={defaultData} setDefaultData={setDefaultData} />
          <Col xl={12}>
            <Form.Label>Attendees</Form.Label>
            <MultipleSelectionAutoComplete
              options={listContact}
              value={selectedClient}
              onChange={(data) => {
                const val = data.map((item) => item.id);
                setDefaultData({ ...defaultData, attendees: val });
                setSelectedClient(data);
              }}
              onDelete={(data) => {
                const val = selectedClient.filter((item) => item.id !== data.id);
                setDefaultData({ ...defaultData, attendees: val });
                setSelectedClient(val);
              }}
              width="250px"
              isClearable={true}
            />
          </Col>
          <Col xl={12}>
            <InputEL
              label={"Location"}
              placeholder="Enter Location..."
              value={defaultData.location}
              change={(ev) => setDefaultData({ ...defaultData, location: ev.target.value })}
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
  );
}
