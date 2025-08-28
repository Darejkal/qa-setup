import * as React from "react";
import { useSelector, useDispatch } from "react-redux";
import ParserEditorService from "services/parserEditorService";
import AuditService from "services/auditServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { debounce } from "lodash";
import { mergeArrayByKey, addIsEnableKey } from "../helper";
import * as PARSER from "../constant";
import { setLogSourceType } from "../stores/action";
import { parserEditorSelector, parsStatusSelector } from "../stores/selector";
import ButtonDefault from "components/Button/ButtonDefault";
import { fieldsSelector } from "stores/selectors/field.selector";
import { htmlDecode } from "helpers/string";
import validate from "helpers/validate";

export default function FooterParsing() {
  const dispatch = useDispatch();
  const { logSourceType } = useSelector(parserEditorSelector);
  const parsStatus = useSelector(parsStatusSelector);
  const [isEnableSaveButton, setIsEnableSaveButton] = React.useState(true);
  const listField = useSelector(fieldsSelector);

  const save = async () => {
    setIsEnableSaveButton(false);
    try {
      const response = await ParserEditorService.logSourceType.update(logSourceType);
      const { isSuccess, errorMessage, data } = getData(response);

      if (isSuccess) {
        dispatch(Message.Success.Show("Save Success."));
        AuditService.addAModificationAudit({
          objectId: Number(logSourceType.id),
          objectName: logSourceType.name,
          objectType: "Log Parsing Rule",
        });

        const { properties, payload_regex, is_preprocessor, machine_type_id, ...restData } = data;
        let newProperties = ParserEditorService.logSourceType.convert2Property(properties);
        const newPayload_regex = ParserEditorService.logSourceType.getPayloadRegex(data);

        if (is_preprocessor) {
          newProperties = mergeArrayByKey(PARSER.DEFAULT_PROPERTY, newProperties, "field_name");
          newProperties = addIsEnableKey(newProperties);
        }
        const newLogSourceType = htmlDecode(data.logSourceType);
        dispatch(
          setLogSourceType({
            ...restData,
            properties: newProperties,
            payload_regex: newPayload_regex,
            is_preprocessor,
            logSourceType: newLogSourceType,
            machine_type_id,
          })
        );
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsEnableSaveButton(true);
    }
  };
  const isValidFieldSelect = (properties) => {
    let listFieldValue = listField.map((item) => item.value);
    let listPropertyError = [];
    listPropertyError = properties.filter((p) => {
      if (listFieldValue.includes(p.field_name)) {
        return false;
      }
      return true;
    });
    if (listPropertyError.length === 0) {
      return true;
    }
    let message = listPropertyError.map((i) => i.name).join(", ");
    dispatch(Message.Error.Show("Field error at properties: " + message));
    return false;
  };

  const isValidDuplicateField = (properties) => {
    let listPropertyFieldValue = properties.map((item) => item.field_name);

    const duplicates = listPropertyFieldValue.filter((item, index) => listPropertyFieldValue.indexOf(item) !== index);
    if (duplicates.length === 0) {
      return true;
    }

    const propertiesErrorName = properties
      .filter((p) => p.field_name === duplicates[0])
      .map((p) => p.name)
      .join(" and ");

    dispatch(Message.Error.Show("Property: " + propertiesErrorName + " have same field. Please check!"));
    return false;
  };

  const checkBeforeSave = () => {
    if (!logSourceType.payload_regex || !validate.isRegex(logSourceType.payload_regex)) {
      setIsEnableSaveButton(true);
      dispatch(Message.Error.Show("The Payload must be a valid regex."));
      return false;
    }
    let allProperties = [...logSourceType.properties];
    if (logSourceType.is_preprocessor) {
      allProperties = allProperties.filter((item) => item.is_enable === true || item.field_name === "payload");
    }
    const properties = allProperties.filter((i) => i.field_name !== "payload");
    if (logSourceType.is_preprocessor) {
      const propertiesEnable = properties.filter((i) => i.is_enable === true);
      if (propertiesEnable.length === 0) {
        setIsEnableSaveButton(true);
        dispatch(Message.Error.Show("You must create at least one property."));
        return false;
      }
    }

    if (!logSourceType.is_preprocessor) {
      if (properties.length === 0) {
        setIsEnableSaveButton(true);
        dispatch(Message.Error.Show("You must create at least one property."));
        return false;
      }
      if (!isValidFieldSelect(properties) || !isValidDuplicateField(properties)) {
        setIsEnableSaveButton(true);
        return false;
      }
    }

    if (!parsStatus) {
      setIsEnableSaveButton(true);
      dispatch(Message.Error.Show("Status must be success before save."));
      return false;
    }
    return true;
  };
  const handleSave = debounce(() => {
    if (!checkBeforeSave()) return;
    save();
  }, 500);

  return <ButtonDefault disabled={!isEnableSaveButton} content="Save" action={handleSave} />;
}
