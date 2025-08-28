import * as React from 'react';
import { useDispatch } from "react-redux";
import FieldValueService from 'services/caseTypeServiceFolder/fieldValueServices';
import CaseTypeService from 'services/caseTypeServiceFolder/caseTypeServices';
import { getData } from 'helpers/responseServices';
import Status from '../status';
import Assigned from "../assigned";
import Priority from "../priority";
import DueDate from "../dueDate";
import Description from "../description";
import Client from "../client";
import CaseType from "../caseType";
import ParentCase from "../parentCase";

export default function CaseDetail({ caseObject, setCaseObject, setUpdated }) {
  const dispatch = useDispatch();
  const [caseFieldList, setCaseFieldList] = React.useState([]);
  const [idToUpdate, setIdToUpdate] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedPriority, setSelectedPriority] = React.useState(null);

  const changeValue = async (v, field) => {
    let value = [];
    value.push({ name: field.name, value: v, id: field.id });
    value = mergeArray(caseFieldList, value).filter((item) =>
      item.hasOwnProperty("value")
    );

    const dataUpdate = {
      caseId: caseObject?.caseId,
      caseTypeId: caseObject?.caseType?.id,
      value: value,
    };
    setIsLoading(true);
    try {
      const res = await (idToUpdate
        ? FieldValueService.update(Number(idToUpdate), dataUpdate)
        : FieldValueService.create(dataUpdate));
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        fetchFieldValueByCaseId();
        dispatch(Message.Success.Show("Update Successfully"));
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const mergeArray = (array1, array2) => {
    const result = [...array1];
    const valueMap = new Map(array2.map((item) => [item.id, item.value]));
    result.forEach((item) => {
      if (valueMap.has(item.id)) {
        item.value = valueMap.get(item.id);
      }
    });
    return result;
  };
  const fetchFieldValueByCaseId = async () => {
    setIsLoading(true);
    try {
      const res = await FieldValueService.getFieldValuesByCaseId(
        caseObject?.caseId
      );
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        const resultField = data.find((item) => item?.caseTypeId !== null);
        if (resultField) {
          let fields = resultField?.caseType?.fields;
          let values = resultField?.value;
          if (!Array.isArray(fields)) {
            fields = [fields];
          }
          if (!Array.isArray(values)) {
            values = [values];
          }
          const result = mergeArray(fields, values);
          setCaseFieldList(result);
          setIdToUpdate(resultField?.id);
        } else {
          await fetchCaseType();
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const fetchCaseType = async () => {
    if (!caseObject.caseType) {
      return;
    }
    const res = await CaseTypeService.fetchById(caseObject?.caseType?.id);
    const { isSuccess, data } = getData(res);
    if (isSuccess) {
      const result = data?.fields.map((item) => ({
        ...item,
        value: "",
        caseTypeId: caseObject?.caseType?.id,
      }));
      setCaseFieldList(result);
    }
  };
  React.useEffect(() => {
    fetchFieldValueByCaseId();
  }, [caseObject?.caseId]);

  return (
    <div
      className="p-2"
      style={{
        width: "100%",
        flex: 1,
        height: "100%",
        overflow: "hidden",
        
      }}
    >
      <Description caseObject={caseObject} setCaseObject={setCaseObject} />
      {/* <CaseName caseObject={caseObject} setCaseObject={setCaseObject} setUpdated={setUpdated}/> */}
      <CaseType caseObject={caseObject} setCaseObject={setCaseObject} />
      <ParentCase caseObject={caseObject} setCaseObject={setCaseObject} />
      <Status
        title="Status"
        caseObject={caseObject}
        setCaseObject={setCaseObject}
      />
      <Assigned caseObject={caseObject} setCaseObject={setCaseObject} />
      <Priority caseObject={caseObject} setCaseObject={setCaseObject} />
      <DueDate caseObject={caseObject} setCaseObject={setCaseObject} />
      <Client caseObject={caseObject} setCaseObject={setCaseObject} />
    </div>
  )
}