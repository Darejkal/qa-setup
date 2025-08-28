import React from "react";
import _ from "lodash";
import { useDispatch, useSelector } from "react-redux";
import { Message } from "components/Dialog/utils";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { parserEditorSelector } from "../../stores/selector";
import { setLogSourceType } from "../../stores/action";
import PropertyItemFooter from "./PropertyItemFooter";
import Name from "./PropertyName";
import Field from "./PropertySelectField";
import DateFormatPatten from "./PropertyDateFormatPatten";
import ExpressionEL from "./PropertyItemExpression";
import DelimiterEL from "./PropertyItemDelimiter";
import ValueDelimiterEL from "./PropertyItemValueDelimiter";
import PropertySelectTypeEL from "./PropertySelectType";
import { EXPRESSION_TYPE_CEF, EXPRESSION_TYPE_GENERIC, EXPRESSION_TYPE_LEEF, EXPRESSION_TYPE_REGEX } from "../../constant";

export default function Property({ property, isEdit, setEdit, index }) {
  const { logSourceType } = useSelector(parserEditorSelector);
  const dispatch = useDispatch();

  // data property
  const [value, setValue] = React.useState(property);

  // validate
  const [isErrorName, setIsErrorName] = React.useState(false);
  const handleCancel = () => {
    setValue(property);
    setEdit(false, property.name);
    clearAllError();
  };
  const clearAllError = () => {
    setIsErrorName(false);
  };
  const handleEdit = () => {
    setEdit(true, property.name);
    setValue(property);
  };
  const handleSave = async () => {
    // check validate input
    if (!handleSaveValidate()) {
      return false;
    }
    clearAllError();
    if (value.expression_type === null) {
      value.delimiter = null;
      value.value_delimiter = null;
      value.expression = null;
    }
    if (
      value.expression_type === EXPRESSION_TYPE_REGEX ||
      value.expression_type === EXPRESSION_TYPE_LEEF ||
      value.expression_type === EXPRESSION_TYPE_CEF
    ) {
      value.delimiter = null;
      value.value_delimiter = null;
    }
    if (value.expression_type === EXPRESSION_TYPE_GENERIC) {
      value.value_delimiter = null;
    }
    const properties = _.clone(logSourceType.properties);
    properties.splice(index, 1, value);
    dispatch(setLogSourceType({ ...logSourceType, properties: properties }));
    setEdit(false, property.name);

    return true;
  };

  const handleSaveValidate = () => {
    const namePro = value.name;
    if (!namePro) {
      setIsErrorName(true);
      dispatch(Message.Error.Show("Name Property is required."));
      return false;
    }
    const i = logSourceType.properties.findIndex((item) => item.name === namePro);
    if (i >= 0 && i !== index) {
      setIsErrorName(true);
      dispatch(
        enqueueSnackbarAction({
          key: "",
          message: "Name is Exist",
          variant: "error",
        })
      );
      return false;
    }
    return true;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <Name property={value} isEdit={isEdit} save={setValue} isError={isErrorName} index={index} />
      <Field property={value} isEdit={logSourceType.is_preprocessor ? false : isEdit} save={setValue} index={index} widthLabel={100} />
      {["ts_kafka_received_at", "time", "etime", "stime"].includes(value.field_name) && (
        <DateFormatPatten property={value} isEdit={isEdit} save={setValue} index={index} />
      )}
      <PropertySelectTypeEL property={value} isEdit={isEdit} save={setValue} index={index} />
      <ExpressionEL property={value} isEdit={isEdit} save={setValue} isError={false} index={index} />
      <DelimiterEL property={value} isEdit={isEdit} save={setValue} isError={false} index={index} />
      <ValueDelimiterEL property={value} isEdit={isEdit} save={setValue} isError={false} index={index} />
      <PropertyItemFooter
        property={value}
        isEdit={isEdit}
        index={index}
        handleEdit={handleEdit}
        handleSave={handleSave}
        handleCancel={handleCancel}
      />
    </div>
  );
}
