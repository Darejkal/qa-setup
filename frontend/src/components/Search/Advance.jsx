import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { checkHasRole } from "configs/userRole";
import { intervalTime, generateParamsFilter } from "./Config";
import { Button, Card } from "react-bootstrap";
import "./Advance.scss";
import TimeRange from "../input/TimeRange/TimeRange";
import HistoryManagement from "./components/HistoryManagement";
import Filters from "./components/Filters";
import HistoryDialog from "./components/HistoryDialog";
import { removeDisplayFieldForLogType } from "services/localStorage";
import ConditionContext from "./components/ConditionContext";
import LabelButton from "components/Button/LabelButton";

dayjs.extend(utc);
dayjs.extend(timezone);

export default function AdvanceSearch(props) {
  const { logType, group = false, roles, params, setParams, columnsDefault } = props;
  const initialParams = () => {
    return {
      time: {
        stime: dayjs().subtract(6, "hours").valueOf(),
        etime: dayjs().valueOf(),
        selectedIntervalTime: intervalTime[0],
      },
      conditions: [],
      columns: columnsDefault,
      logType: "",
      cold_search: false,
    };
  };
  const [history, setHistory] = useState({});

  const role = useSelector(roleSelector);
  const canWrite = () => checkHasRole(roles, role);
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  const { openPopupQuery } = React.useContext(ConditionContext);

  const handleSearch = useCallback(() => {
    const paramClone = generateParamsFilter(params);
    setParams(paramClone);
  }, [params]);

  const handleSearchByParam = (p) => {
    const paramClone = generateParamsFilter(p);
    setParams(paramClone);
  };

  const handleSave = useCallback(() => {
    setHistory({
      name: "",
      content: JSON.stringify(params),
      type: logType,
    });
    setType("create");
    setOpenDialog(true);
  }, [logType, params]);

  const handleClear = useCallback(() => {
    setParams({ ...initialParams(), logType });
    removeDisplayFieldForLogType(`column_${logType}`);
  }, [logType]);

  const changeTime = useCallback(
    (time) => {
      const newPrams = { ...params, time };
      setParams(newPrams);
    },
    [params]
  );

  const changeConditions = useCallback(
    (conditions) => {
      const newPrams = { ...params, conditions };
      setParams(newPrams);
    },
    [params]
  );
  const [needUpdateHistory, setNeedUpdateHistory] = React.useState(false);
  const handleOnSaveHistory = async () => {
    setNeedUpdateHistory(true);
    setOpenDialog(false);
    setNeedUpdateHistory(false);
  };

  useEffect(() => {
    setParams({ ...initialParams(), logType });
  }, [logType]);

  const isShowAddQuery = useMemo(() => {
    if (!params.conditions || params.conditions.length === 0) return true;
    return params.conditions.every((s) => !!s.operator);
  }, [params.conditions]);

  const addNewQuery = () => {
    openPopupQuery({
      index: -1,
      item: { query_string: "" },
    });
  };

  return (
    <Card className="custom-card">
      <Card.Body>
        <div className="contact-header">
          <div className="d-sm-flex d-block align-items-center justify-content-between">
            <div className="d-flex mt-sm-0 mt-2 align-items-center advance_filter_wrapper">
              <HistoryManagement
                title="Group history"
                update={(history) => {
                  const ct = JSON.parse(history.content);
                  setParams(ct);
                  handleSearchByParam(ct);
                }}
                params={params}
                roles={roles}
              />
              <TimeRange time={params.time} setTime={(time) => changeTime(time)} />
            </div>
            <div className="btn-list mb-0">
              {isShowAddQuery && <LabelButton onClick={() => addNewQuery()} text="Add Query" iconClass="bx bx-plus-circle" />}
              <Button variant="" type="button" className="btn-wave btn btn-primary rounded-pill" onClick={handleSearch}>
                Search
              </Button>
              {canWrite() && (
                <Button variant="" type="button" className="btn-wave btn btn-primary rounded-pill" onClick={handleSave}>
                  Save
                </Button>
              )}
              <Button variant="" type="button" className="btn-wave btn btn-primary rounded-pill" onClick={handleClear}>
                Clear all
              </Button>
            </div>
          </div>
          <Filters conditions={params.conditions} setConditions={(conditions) => changeConditions(conditions)} logType={logType} />
        </div>
      </Card.Body>
      <HistoryDialog
        titleLog={props.title}
        history={history}
        type={type}
        openDialog={openDialog}
        onOk={handleOnSaveHistory}
        onCancel={() => setOpenDialog(false)}
      />
    </Card>
  );
}
