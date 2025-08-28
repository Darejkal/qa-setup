import React, { useEffect, useMemo, useRef, useState, forwardRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from '@fullcalendar/list';
import interactionPlugin, { Draggable } from "@fullcalendar/interaction";

const CalendarEL = forwardRef(({ handleDateSelect, handleEventClick, handleEvents }, ref) => {
  function renderEventContent(eventInfo) {
    return (
      <>
        {/* <b>{eventInfo.timeText}</b> */}
        <i>{eventInfo.event.title}</i>
      </>
    );
  }
  return (
    <div id='calendar2'>
      <FullCalendar
        ref={ref}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        views= {{
          asdfasdfasdf: {
            type:"dayGridMonth",
            buttonText: "abcdef"
          },
        }}
        customButtons= {{
          asdfasdfasdf: {
            text: "sdfasdfsdf",
            click: function() {
              console.log("sdfasdf");
            }
          }
        }}
        initialView="dayGridMonth"
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        // initialEvents={events}
        select={handleDateSelect}
        eventContent={renderEventContent}
        eventClick={handleEventClick}
        eventsSet={handleEvents}
      />
    </div>
  );
});

export default CalendarEL;
