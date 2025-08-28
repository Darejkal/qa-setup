import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import validate from "helpers/validate";
import InputEL from "components/input/Text";
import { setLogSourceType } from "../stores/action";
import { parserEditorSelector } from "../stores/selector";

export default function Payload() {
  const dispatch = useDispatch();
  const { logSourceType } = useSelector(parserEditorSelector);

  const handleChangePayload = (e) => {
    dispatch(
      setLogSourceType({ ...logSourceType, payload_regex: e.target.value })
    );
  };

  return (
    <InputEL
      change={handleChangePayload}
      value={logSourceType.payload_regex}
      label="Payload:"
      name="payload"
      widthLabel={50}
      placeholder="Enter Payload"
      error={!validate.isRegex(logSourceType.payload_regex)}
    />
  );
}
