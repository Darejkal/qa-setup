import React from "react";
import TextFieldCustom from "components/textField/TextFieldCustom";
import { ActionType } from "components/Dialog/constant";
import ActionDialog from "components/Dialog/actionDialog";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import { formatTimeFromStringIfPosible } from "helpers/timeConvert";
import logsServices from "services/logsServices";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import { getData2Layer } from "helpers/responseServices";
import { combineText } from "helpers/string";
import { getNumber } from "./Filters/utils";
import Pageheader from "components/pageheader/pageheader";
import Header from "components/Header/Index";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export default function DataRowDialog({
  rowSelected,
  onClose,
  params,
  fields,
  title,
  logType = "",
}) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [rowData, setRowData] = React.useState([]);
  const [rawLogId, setRawLogId] = React.useState("");
  const dispatch = useDispatch();

  const onCloseLocal = () => {
    onClose();
    setRawLogId("");
    setRowData([]);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchAllRowData = async (dataRow) => {
    const receiveTime = dataRow?.eventTime
      ? dataRow?.eventTime
      : dataRow.ts_kafka_received_at;
    const unixSTime =
      receiveTime !== null
        ? Number(receiveTime) - 2
        : dayjs.tz(params.time.stime, tz).valueOf();
    const unixETime =
      receiveTime !== null
        ? Number(receiveTime)
        : dayjs.tz(params.time.etime, tz).valueOf();
    const unixTime = {
      stime: unixSTime,
      etime: unixETime,
    };
    const requestData = {
      ...params,
      time: unixTime,
      conditions: [
        {
          type: "string",
          field: logType === "event" ? "event_id" : "raw_log_id",
          operator: "equals",
          value: logType === "event" ? dataRow.event_id : dataRow.raw_log_id,
        },
      ],
      columns: fields,
    };
    setIsLoading(true);
    try {
      const res = await logsServices.getLogs(requestData, 1, 100);
      const [data] = res.data.data;
      const transformData = Object.entries(data).map(([label, value]) => ({
        label,
        value,
      }));
      setRowData(transformData);
      setIsLoading(false);
      const encrypted = (data.encrypted && JSON.parse(data.encrypted)) || {};
      if (
        getNumber(data.encryption_config_id) !== 0 &&
        Object.keys(encrypted).length !== 0
      ) {
        const param = {
          encryption_config_id: data.encryption_config_id,
          encrypted: data.encrypted,
        };
        getLogDecrypt(param);
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const [decryptData, setDecryptData] = React.useState({
    encrypted: [],
    encryption_config_id: 0,
  });
  const getLogDecrypt = async (param) => {
    try {
      const res = await logsServices.getLogDecrypt(param);
      const { isSuccess, data, errorMessage } = getData2Layer(res);

      if (isSuccess) {
        const decrypted = data?.data.decrypted;
        if (!decrypted) {
          return;
        }
        const listData = Object.keys(decrypted).map((e) => {
          return { key: e, value: decrypted[e] };
        });

        setDecryptData({
          encrypted: listData,
          encryption_config_id: param.encryption_config_id,
        });
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  React.useEffect(() => {
    if (!rowSelected?.raw_log_id) {
      return;
    }
    const rawLogIdSelected = rowSelected.raw_log_id;
    if (rawLogId !== rawLogIdSelected) {
      fetchAllRowData(rowSelected);
      setRawLogId(rawLogIdSelected);
    }
  }, [rowSelected]);

  return (
    <ActionDialog
      title={title ?? ""}
      type={ActionType.Details}
      open={rowSelected !== null}
      handleCancel={onCloseLocal}
      isShowDisplayOk={false}
      isLoading={isLoading}
      size="lg"
    >
      {decryptData.encrypted && decryptData.encryption_config_id !== 0 && (
        <>
          <Header header="Decrypt Data" />
          <TextFieldCustom
            labelWidth="250px"
            height="auto"
            label="encryption_config_id"
            text={decryptData.encryption_config_id?.toString() ?? "N/A"}
            wordBreak="break-word"
            alignItems="start"
          />
          {decryptData.encrypted.map((item, index) => (
            <TextFieldCustom
              key={combineText(index, item.key)}
              labelWidth="250px"
              height="auto"
              label={item.key.toString() ?? ""}
              text={item.value.toString() ?? ""}
              wordBreak="break-word"
              alignItems="start"
            />
          ))}
        </>
      )}
      <Header header="Normal Data" />
      {rowData &&
        rowData.length > 0 &&
        [...rowData].map((item, index) => {
          let formatedValue = "N/A";
          if (item.value) {
            formatedValue = formatTimeFromStringIfPosible(item.value);
          }
          if (typeof item.value === "boolean") {
            formatedValue = String(item.value);
          }
          return (
            <div key={combineText(item.raw_log_id, index)}>
              <TextFieldCustom
                labelWidth="250px"
                key={combineText(item.raw_log_id, index)}
                height="auto"
                label={item.label}
                text={formatedValue}
                wordBreak="break-word"
                alignItems="start"
                isShowSpace={true}
              />
            </div>
          );
        })}
    </ActionDialog>
  );
}
