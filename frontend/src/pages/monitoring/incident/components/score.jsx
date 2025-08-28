import * as React from "react";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant.jsx";
// import { BasicTable } from "components/dataTable/basicTable";
import { getIncidentEventData, getData } from "helpers/responseServices";
import InputNumber from "components/input/Number";
import { MIN_SCORE, MAX_SCORE } from "../constant";
import IncidentService from "services/incidentService";
export default function ScoreDialog({ open, handleCloseDialog, size, incidentId, score, incidentDetail, setRefreshIncident }) {
  const [listData, setListData] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [tmpScore, setTmpScore] = React.useState(score);
  const [errorMessage, setErrorMessage] = React.useState("");
  const handleValueChange = (score) => {
    if (Number(score) < MIN_SCORE || Number(score) > MAX_SCORE) {
      setErrorMessage(`Scores must be between ${MIN_SCORE} to ${MAX_SCORE}.`);
    }
    if (score === "") {
      setErrorMessage("");
    }
    setTmpScore(Number(score));
  };
  const fetchData = async () => {
    setIsLoading(true);
    const param = {
      id: incidentId,
      page: 1,
      pageSize: 20,
    };
    try {
      const res = await IncidentService.getEventList(param);
      // const { ...paging } = param;
      const { isSuccess, data, total } = getIncidentEventData(res);
      if (isSuccess) {
        setListData(data);
        // setPagination({ ...paging, total });
      } else {
        // dispatch(Message.Error.Show())
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  const saveScore = async () => {
    if (Number(tmpScore) < MIN_SCORE || Number(tmpScore) > MAX_SCORE) {
      setErrorMessage(`Scores must be between ${MIN_SCORE} to ${MAX_SCORE}.`);
      // dispatch(
      //   Message.Error.Show(
      //     `Scores must be between ${MIN_SCORE} to ${MAX_SCORE}.`
      //   )
      // );
      return;
    }
    try {
      const payload = { incident_id: incidentId, score: tmpScore };
      const res = await IncidentService.addScore(payload);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        setRefreshIncident();
        handleClose();
        // dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectName: `${incidentDetail.rule_name} Score`,
          objectType: "Incident",
        });
      } else {
        // dispatch(Message.Error.Edit(errorMessage))
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };
  React.useEffect(() => {
    fetchData({ id: incidentId, page: 1, pageSize: 20 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incidentId]);
  const handleClose = () => {
    // setPagination({ ...DEFAULT_PAGE_SETTING, total: pagination.total });
    handleCloseDialog();
    setErrorMessage("");
    setTmpScore(score);
  };
  React.useEffect(() => {
    if (score) {
      setTmpScore(score);
    }
    setErrorMessage("");
  }, [score]);
  return (
    <ActionDialog
      type={ActionType.Edit}
      open={open}
      title="Incident Score"
      handleCancel={handleClose}
      size={size}
      textCancel="Cancel"
      handleConfirm={saveScore}
    >
      <InputNumber min="0" value={tmpScore} onChange={handleValueChange} error={!!errorMessage} helperText={errorMessage} onBlur={(e) => {}} />
    </ActionDialog>
  );
}
