import * as React from "react";
import IncidentService from "services/incidentService";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant.jsx";
import { BasicTable } from "components/dataTable/basicTable";
import { getIncidentEventData } from "helpers/responseServices";
import { LIST_EVENT_COLUMNS } from "../constant";
import EventDetailDialog from "./eventDetailDialog";
const DEFAULT_PAGE_SETTING = {
  page: 1,
  pageSize: 20,
  total: 0,
};
export default function EventListDialog({ open, handleCloseDialog, size, incidentId }) {
  const [listData, setListData] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentEvent, setCurrentEvent] = React.useState("");
  const [pagination, setPagination] = React.useState(DEFAULT_PAGE_SETTING);
  const [currentEventTime, setCurrentEventTime] = React.useState("");
  const isShowDetail = () => currentEvent !== "";

  const fetchData = async (param) => {
    // const param = {
    //   id: incidentId,
    //   page: 1,
    //   pageSize: 50,
    // };
    setIsLoading(true);
    try {
      const res = await IncidentService.getEventList(param);
      // const { id, page, pageSize } = param; // Destructure directly
      const { isSuccess, data, total } = getIncidentEventData(res);
      if (isSuccess) {
        setListData(data);
        // setPagination({ id, page, pageSize, total }); // Include total in pagination
      } else {
        // dispatch(Message.Error.Show());
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false); // Assuming you meant to set `setIsLoading(false)` here
    }
  };
  React.useEffect(() => {
    // fetchData();
    fetchData({
      id: incidentId,
      page: 1,
      pageSize: 50,
    });
  }, [incidentId]);

  const handleClose = () => {
    setPagination({ ...DEFAULT_PAGE_SETTING, total: pagination.total });
    handleCloseDialog();
  };
  const onClickRow = (row) => {
    setCurrentEvent(row?.event_id);
    setCurrentEventTime(row?.eventTime);
  };
  return (
    <ActionDialog type={ActionType.None} open={open} title="List Event" handleCancel={handleClose} size="lg" textCancel="Cancel">
      <BasicTable isShowFilter={false} columns={LIST_EVENT_COLUMNS} data={listData} isLoading={isLoading} onRowClick={(row) => onClickRow(row)} />
      <EventDetailDialog
        eventId={currentEvent}
        eventTime={currentEventTime}
        openDialog={isShowDetail()}
        handleCloseDialog={() => setCurrentEvent("")}
      />
    </ActionDialog>
  );
}
