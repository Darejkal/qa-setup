import * as React from "react";
import logsServices from "services/logsServices";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";

function FieldSelect({ change, label, style, value, listField }) {
  const [listDisplay, setListDisplay] = React.useState([{ value: "", label: "", type: "", operators: [] }]);

  const fetchListFiledLog = async () => {
    const response = await logsServices.getFieldsForFilters("parsed_object");
    if (response.status === 200) {
      const list = Object.keys(response.data);
      const listSelect = [];
      for (const element of list) {
        listSelect.push({
          value: element,
          label: element,
          type: response.data[element].type,
          operators: response.data[element].operators,
        });
      }
      setListDisplay(listSelect);
    }
  };
  React.useEffect(() => {
    if (listField === undefined) {
      fetchListFiledLog();
    } else {
      setListDisplay(listField);
    }
  }, [listField]);

  const handleChange = (e) => {
    change(e);
  };

  return <SelectionAutoComplete style={style} options={listDisplay} value={value} label={label} onChange={handleChange} isVerticalLayout />;
}

export default FieldSelect;
