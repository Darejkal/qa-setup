import * as React from "react";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant.jsx";
import Typography from "components/textField/typography";
import useListFieldLog from "components/Search/components/useListFieldLog";
import dayjs from "dayjs";
import logsServices from "services/logsServices";
import { formatTimeFromStringIfPosible } from "helpers/timeConvert";
import { combineText } from "helpers/string";

export default function EventDetailDialog({ eventId, eventTime, openDialog, handleCloseDialog }) {
  const [rowData, setRowData] = React.useState([]);
  const { fields } = useListFieldLog("event");
  const [isLoading, setIsLoading] = React.useState(false);
  const fetchAllRowData = async (id) => {
    const unixTime = {
      stime: eventTime !== null ? dayjs(eventTime).valueOf() - 60000 : dayjs.tz(dayjs().subtract(2, "month"), tz).valueOf(),
      etime: eventTime !== null ? dayjs(eventTime).valueOf() + 60000 : dayjs.tz(dayjs(), tz).valueOf(),
    };
    const requestData = {
      time: unixTime,
      conditions: [
        {
          type: "string",
          field: "event_id",
          operator: "equals",
          value: id,
        },
      ],
      columns: fields,
      logType: "event",
    };
    setIsLoading(true);
    try {
      const res = await logsServices.getLogs(requestData, 1, 100);
      const data = res?.data?.data[0];
      if (data) {
        const transformData = Object.entries(data).map(([label, value]) => ({
          label,
          value,
        }));
        setIsLoading(false);
        setRowData(transformData);
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  React.useEffect(() => {
    if (eventId) {
      fetchAllRowData(eventId);
    }
  }, [eventId, eventTime]);

  const handleClose = () => {
    handleCloseDialog();
  };
  return (
    <ActionDialog
      type={ActionType.None}
      open={openDialog}
      title="Event Details"
      handleCancel={handleClose}
      textCancel="Cancel"
      isLoading={isLoading}
      size="lg"
      isBackDrop={true}
    >
      {rowData &&
        rowData.length > 0 &&
        [...rowData].map((item, index) => {
          let formatedValue = "N/A";
          if (item.value) {
            formatedValue = formatTimeFromStringIfPosible(item.value);
          }
          return (
            <div key={combineText(item.raw_log_id, index)}>
              <Typography key={combineText(item.raw_log_id, index)} label={item.label} text={formatedValue} />
            </div>
          );
        })}
    </ActionDialog>
  );
}
