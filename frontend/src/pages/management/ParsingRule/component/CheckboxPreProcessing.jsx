import * as React from "react";
import _ from "lodash";
import { useSelector } from "react-redux";
import CheckBox from "components/input/CheckBox";
import { parserEditorSelector } from "../stores/selector";

function CheckboxPreProcessing() {
  const { logSourceType } = useSelector(parserEditorSelector);
  return <CheckBox checked={logSourceType.is_preprocessor} readOnly disable label="Is for pre process" />;
}

export default CheckboxPreProcessing;
