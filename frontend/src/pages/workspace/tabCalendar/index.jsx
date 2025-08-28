import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, Col, Row } from 'react-bootstrap';
import { useDispatch } from "react-redux";

import Activities from "./activities";
import CalendarEL from './calendar';
import ActivityDialog from "./Dialog";

import CaseEventServices from "services/caseEventServices";
import { Message } from "components/Dialog/utils";
import { getUser } from 'services/localStorage';

const TabCalendar = ({caseObject}) => {
  const dispatch = useDispatch();
  const [events, setEvents] = useState([]);
  const [eventSelected, setEventSelected] = useState(null);
  const [isOpenDialog, setIsOpenDialog] = useState(false);
  const ref = useRef(null);
  const myAccount = JSON.parse(getUser());

  const handleEventClick = (clickInfo) => {
    const id = parseInt(clickInfo.event.id);
    const ev = events.find((e) => parseInt(e.id) === id);

    if (ev) {
      setEventSelected(ev);
      setIsOpenDialog(true);
    }
  };
  const handleEvents = () => {
    console.log("handleEvents");
  };

  const handleDateSelect = (selectInfo) => {
    const newEvent = {
      id: null,
      title: "",
      startTime: selectInfo.startStr + 'T01:00:00',
      endTime: selectInfo.startStr + 'T09:00:00',
      allDay: false,
      repeat: false,
      attendees: [],
      location: "",
      description: "",
      sendReminder: false,
      frequency : 1,
      every: 1,
      caseId: caseObject?.caseId,
      userId: myAccount?.id
    };
    setEventSelected(newEvent);
    setIsOpenDialog(true);
  };

  const handleSave = (event) => {
    const newEvent = {
      ...event,
      caseId: caseObject?.caseId,
      startTime: event.startTime.toISOString(),
      endTime: event.endTime.toISOString(),
      attendees: typeof event.attendees === 'string' ? event.attendees : JSON.stringify(event.attendees || []),
      userId: myAccount?.id
    };
    delete newEvent.start;
    delete newEvent.end;
    if (newEvent.id) {
      CaseEventServices.update(newEvent).then((res) => {
        const newE = res.data.data;
        newE.className = "fc-event fc-h-event fc-daygrid-event fc-daygrid-block-event bg-primary border";
        newE.start = newE.startTime;
        newE.end = newE.endTime;
        setEvents(events.map((e) => (e.id === newE.id ? newE : e)));
        ref.current.getApi().getEventById(newE.id).remove();
        ref.current.getApi().addEvent(newE);
        setIsOpenDialog(false);
        dispatch(Message.Success.Show("Update successfully!"));
      });
    } else {
      delete newEvent.id;
      CaseEventServices.create(newEvent).then((res) => {
        const newE = res.data.data;
        newE.className = "fc-event fc-h-event fc-daygrid-event fc-daygrid-block-event bg-primary border";
        newE.start = newE.startTime;
        newE.end = newE.endTime;
        setEvents([...events, newE]);
        ref.current.getApi().addEvent(newE);
        setIsOpenDialog(false);
        dispatch(Message.Success.Show("Create successfully!"));
      });
    }
  };

  const fetchAllEvents = async () => {
    const listEV = await CaseEventServices.fetchAll(caseObject?.caseId);
    const newEvents = listEV.data.data.map((ev) => {
      ev.start = ev.startTime;
      ev.end = ev.endTime;
      ev.className = "fc-event fc-h-event fc-daygrid-event fc-daygrid-block-event bg-primary border";
      ev.attendees = ev.attendees ? JSON.parse(ev.attendees) : [];
      return ev;
    });
    setEvents(newEvents);
    newEvents.forEach(event => {
      if (!ref.current.getApi().getEventById(event.id)) {
        ref.current.getApi().addEvent(event)
      }
    });
  };

  const handleDelete = (id) => {
    CaseEventServices.deleteById(id).then((res) => {
      if (res.data.data) {
        setEvents(events.filter((e) => e.id !== id));
        ref.current.getApi().getEventById(id).remove();
        dispatch(Message.Success.Show("Delete successfully!"));
      } else {
        dispatch(Message.Error.Show(res.data.errorMessage));
      }
    });
  };

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    fetchAllEvents();
  }, []);

  return (
    <Row>
      <Activities
        listEvent={events}
        openPopupCreate={(e) => {
          setIsOpenDialog(true)
          setEventSelected(e);
        }}
        handleDelete={handleDelete}
      />
      <Col xl={8}>
        <Card className="custom-card">
          {/* <Card.Header>
            <Card.Title>Full Calendar</Card.Title>
          </Card.Header> */}
          <Card.Body>
            <CalendarEL
              ref={ref}
              handleDateSelect={handleDateSelect}
              handleEventClick={handleEventClick}
              handleEvents={handleEvents}
            />
          </Card.Body>
        </Card>
      </Col>
      {isOpenDialog && 
        <ActivityDialog
          data={eventSelected}
          caseObject={caseObject}
          isOpen={isOpenDialog}
          onOk={(ev) => handleSave(ev)}
          onCancel={() => setIsOpenDialog(false)}
        />
      }
    </Row>
  );
};

export default TabCalendar;
