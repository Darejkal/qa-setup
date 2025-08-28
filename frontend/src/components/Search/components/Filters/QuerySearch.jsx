import * as React from "react";
import _ from "lodash";
import DialogCustom from "components/Dialog/basicDialog";
import { ErrorsMsg, MAX_LENGTH_QUERY_SQL } from "./constants";
import { buildErrorsMsg } from "./utils";
import Textarea from "components/input/Textarea";

export default function QuerySearch(props) {
  const {
    isOpen,
    selectConditionIndex,
    cancelButton,
    selectCondition,
    setConditions,
    conditions,
  } = props;
  const [datas, setDatas] = React.useState(selectCondition);
  const [hasError, setHasError] = React.useState(false);
  const handleOnchangeData = (val) => {
    if (val === "") {
      setHasError(true);
    } else setHasError(false);
    if (val) setHasError(false);
    const dataUpdate = { ...datas, query_string: val };
    setDatas(dataUpdate);
  };

  const handleClickSave = () => {
    if (datas.query_string === "") {
      setHasError(true);
      return;
    }
    const isInvalid =
      !datas.query_string || datas.query_string.length > MAX_LENGTH_QUERY_SQL;
    setHasError(isInvalid);
    if (isInvalid) return;

    if (typeof datas.query_string === "string") {
      datas.query_string = datas.query_string.trim();
    }
    let newCondition = _.clone(conditions);
    if (selectConditionIndex === -1) {
      newCondition = [...conditions, datas];
    } else {
      newCondition[selectConditionIndex] = datas;
    }
    setConditions(newCondition);
    cancelButton();
  };

  const cancelLocalAction = () => {
    setHasError(false);
    cancelButton();
  };

  React.useEffect(() => {
    setDatas(selectCondition);
  }, [selectCondition]);

  const close = () => {
    cancelLocalAction();
    setHasError(false);
  };

  return (
    <DialogCustom
      open={isOpen}
      handleCancel={close}
      handleConfirm={handleClickSave}
      title={selectConditionIndex === -1 ? "Add Query" : "Update Query"}
      confirmText="save"
    >
      <Textarea
        label="Query"
        error={hasError}
        change={handleOnchangeData}
        value={datas.query_string}
        maxLength={1024}
        rows={5}
      />
      <p className="fw-semibold mt-1 mb-1 text-primary">
        ⁕ Use UTC+0 time for this function only.
      </p>
      <center
        style={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "baseline",
        }}
      >
        {hasError && buildErrorsMsg(ErrorsMsg.INPUT_VALUE_INVALID)}
      </center>
    </DialogCustom>
  );
}
