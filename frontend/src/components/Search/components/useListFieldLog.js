import { useEffect, useMemo, useState } from "react";
import logsServices from "services/logsServices";

export default function useListFieldLog(type) {
  const [fieldData, setFieldData] = useState({});
  useEffect(() => {
    const fetchListFiledLog = async () => {
      const response = await logsServices.getFieldsForFilters(type);
      if (response.status === 200) {
        setFieldData(response.data);
      }
    };
    fetchListFiledLog();
  }, [type]);

  const mappedFields = useMemo(() => {
    const listSelect = [];
    for (const element of Object.keys(fieldData)) {
      listSelect.push({
        value: element,
        label: element,
        type: fieldData[element].type,
        operators: fieldData[element].operators,
      });
    }
    return listSelect;
  }, [fieldData]);

  return {
    fields: Object.keys(fieldData),
    fieldData,
    mappedFields,
  };
}
