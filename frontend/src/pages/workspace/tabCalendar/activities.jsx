import React, { useEffect, useMemo, useRef, useState } from "react";

import { Card, Col, Button } from 'react-bootstrap';
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import "./activities.scss";
import { useDispatch } from 'react-redux';
import { Message } from "components/Dialog/utils";
import { eventFilterOptions } from "../constant";
import dayjs from 'dayjs';

const Activities = ({listEvent, openPopupCreate, handleDelete}) => {
  const dispatch = useDispatch();
  const [filter, setFilter] = React.useState(localStorage.getItem('eventsFilter') || 'all');
  const [eventFilterList, setEventFilterList] = React.useState([]);
  React.useEffect(() => {
    const eventsFilterLocal = localStorage.getItem('eventsFilter') || 'all';
    setFilter(eventsFilterLocal);
    handleFilterChange(eventsFilterLocal)
  }, [listEvent]);

  const fetchAllEvents = async () => {
    try {
      setEventFilterList(listEvent);
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  const fetchThisWeekEvents = async () => {
    try {
      const today = dayjs();
      const newEvents = listEvent.filter(event => dayjs(event.startTime).isSame(today, 'week'));
      setEventFilterList(newEvents);
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  }

  const fetchEventsFilter = async (filter) => {
    switch (filter) {
      case 'all':
        await fetchAllEvents();
        break;
      case 'This week':
        await fetchThisWeekEvents();
        break;
      default:
        console.error('Invalid filter type:', filter);
    }
  }

  const handleFilterChange = async (filter) => {
    setFilter(filter);
    localStorage.setItem('eventsFilter', filter);
    await fetchEventsFilter(filter);
  };

  return (
    <Col xl={4}>
      <Card className="custom-card">
        <div className="card-header d-grid">
          <button className="btn btn-primary-light btn-wave" onClick={(e) => openPopupCreate(null)}>
            <i className="ri-add-line align-middle me-1 fw-semibold d-inline-block"></i>
            Create New Event
          </button>
        </div>
        <div className="custom-card h-100 p-2">
          <div className="p-2 border-bottom">
            <div className="d-flex align-items-center mb-4 justify-content-between">
              <div className="btn-list" style={{ display: 'flex', gap: '8px' }}>
                {eventFilterOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={filter === option.value ? 'secondary' : 'secondary-light'}
                    className="btn btn-sm btn-wave"
                    onClick={() => handleFilterChange(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              {/* <button className="btn btn-primary-light btn-sm btn-wave">View All</button> */}
            </div>
            <ul className="list-unstyled mb-0 fullcalendar-events-activity" id="full-calendar-activity" style={{ maxHeight: "25rem"}}>
              {eventFilterList.map(event => (
                <li key={event.id} className="li-event">
                  <div className="d-flex align-items-center justify-content-between flex-wrap" onClick={(e) => openPopupCreate(event)}>
                    <p className="mb-1 fw-semibold" title={event.title}>
                      {new Date(event.start).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <span className="badge bg-light text-default mb-1">
                      {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="mb-0 text-muted fs-12">
                    {event.title}
                  </p>
                  <div className="btn-delete">
                    <ActionColumn
                      type={ActionType.Delete}
                      action={() => {
                        handleDelete(event.id);
                      }}
                      useAutoDialog
                      confirmText={`Do you want to delete this Event?`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </Col>
  );
};

export default Activities;
