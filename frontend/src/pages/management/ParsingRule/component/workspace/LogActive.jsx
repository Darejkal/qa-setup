import * as React from "react";
import _ from "lodash";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { Modal } from "react-bootstrap";
import { htmlDecode } from "helpers/string";
import { FORMAT_TIME } from "configs";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import ParserEditorService from "services/parserEditorService";
import validate from "helpers/validate";
import { setParsStatus, setValidateData } from "../../stores/action";
import { parserEditorSelector, parsStatusSelector } from "../../stores/selector";
import { Table } from "react-bootstrap";

dayjs.extend(utc);

export default function LogActive() {
  const { logSourceType, rawLog } = useSelector(parserEditorSelector);
  const parsStatus = useSelector(parsStatusSelector);

  const dispatch = useDispatch();

  const [listTitle, setListTitle] = React.useState([]);
  const [listValue, setListValue] = React.useState([]);
  const [isShowStatus, setIsShowStatus] = React.useState(false);

  React.useEffect(() => {
    if (!rawLog) {
      setIsShowStatus(false);
      dispatch(setParsStatus(false));
    } else if (logSourceType.is_preprocessor) {
      setIsShowStatus(true);
    } else if (logSourceType.payload_regex && logSourceType.properties.length > 0) {
      setIsShowStatus(true);
    } else {
      dispatch(setParsStatus(false));
      setIsShowStatus(false);
    }

    const debouncedFetchData = _.debounce(testRawLog, 1000, {
      leading: false,
      trailing: true,
    });

    if (validate.isRegex(logSourceType.payload_regex)) {
      debouncedFetchData();
    }
    return () => {
      debouncedFetchData.cancel();
    };
  }, [logSourceType, rawLog, dispatch]);

  const testRawLog = async () => {
    const res = await ParserEditorService.logSourceType.testLog(logSourceType, rawLog);
    dispatch(setParsStatus(res?.data?.status));
    dispatch(setValidateData(logSourceType, rawLog));
    if (parseInt(res?.data?.code, 10) !== 2000) {
      enqueueSnackbarAction({ key: "2", message: "Fail", variant: "error" });
      return;
    }

    const data = res?.data?.data;
    if (!data?.fields) {
      setListTitle([]);
      setListValue([]);
      return;
    }
    const titles = data.fields.split(",").filter((i) => i !== "payload");
    const value = [];
    for (const item of titles) {
      if (data[item] !== undefined) {
        if (data[item] === 0) {
          value.push(data[item]);
        } else {
          value.push(htmlDecode(data[item]));
        }
      } else {
        value.push("");
      }
    }
    setListTitle(titles);
    setListValue(value);
  };
  const renderValue = (item) => {
    if (/^[1-9]\d{12}$/.test(String(item))) {
      return dayjs
        .unix(item / 1000)
        .utc()
        .format(FORMAT_TIME);
    }
    return item;
  };

  return (
    <div style={{ marginTop: "20px", overflowX: "auto" }}>
      <Modal.Title as="h5">Log Activity Preview</Modal.Title>
      <div style={{ marginTop: "12px" }}>
        A preview of the payloads in the Workspace as they would appear in the Log Activity viewer using the current configuration.
      </div>
      {isShowStatus && (
        <div style={{ marginTop: "20px" }}>
          <Modal.Title as="h5">
            Status - {parsStatus ? <span style={{ color: "#26bf94" }}>Success</span> : <span style={{ color: "#e6533c" }}>Fail</span>}{" "}
          </Modal.Title>
          {parsStatus && (
            <Table className="table text-nowrap" style={{ marginTop: "20px" }}>
              <thead>
                <tr>
                  {listTitle.map((item) => (
                    <th key={`title_${item}_${Math.random() * 100000}`} scope="col">
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {listValue.map((item) => (
                    <td key={`value_${item}_${Math.random() * 100000}`} align="left">
                      {renderValue(item)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </Table>
          )}
        </div>
      )}
    </div>
  );
}
