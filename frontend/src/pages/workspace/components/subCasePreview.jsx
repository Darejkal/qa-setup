import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CaseStatusField from "./caseInfo/status";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";
import { getData } from "helpers/responseServices";
import DynamicInput from "components/input/WithLabel/DynamicInput";
import CaseService from "services/caseServices";
import { useDispatch } from "react-redux";
import FieldValueService from "services/caseTypeServiceFolder/fieldValueServices";
import "./style.scss";
import { Message } from "components/Dialog/utils";



const subCasePreview = ({ caseObject, childCaseSelect }) => {
  const dispatch = useDispatch();
  const [caseFieldList, setCaseFieldList] = useState([]);
  const [idToUpdate, setIdToUpdate] = useState(null);
  const mergeArray = (array1, array2) => {
    const result = [...array1];
    const valueMap = new Map(array2.map(item => [item.id, item.value]));
    result.forEach(item => {
      if (valueMap.has(item.id)) {
        item.value = valueMap.get(item.id);
      }
    });
    return result;
  };
  const handleChangeStatus = async (status) => {
    const payload = {
      caseId: childCaseSelect?.caseId,
      status: status?.id,
      modifiedby: childCaseSelect?.createdby ? childCaseSelect?.createdby : childCaseSelect?.modifiedby
    }
    try {
      const res = await CaseService.updateStatus(payload);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        dispatch(Message.Success.Edit(`status of ${childCaseSelect?.caseName}`))
      }
    } catch (error) {
      dispatch(Message.Error.Create(error.response.data.message));

    } finally {

    }
  };
  async function fetchCaseType() {
    if (!childCaseSelect?.caseType) {
      return;
    }
    const res = await CaseTypeService.fetchById(childCaseSelect?.caseType?.id);
    const { isSuccess, data } = getData(res);
    if (isSuccess) {
      setCaseFieldList(data?.fields);
    }
  }
  const fetchFieldValueByCaseId = async () => {
    try {
      const res = await FieldValueService.getFieldValuesByCaseId(childCaseSelect?.caseId);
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
          setIdToUpdate(resultField?.id)
        } else {
          await fetchCaseType();
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };
  useEffect(() => {
    fetchFieldValueByCaseId();
  }, [childCaseSelect, caseObject]);
  const divRef = useRef(null);
  useEffect(() => {
    const divElement = divRef.current;
    if (divElement.scrollHeight >= 210) {
      divElement.classList.add('add-scroll');
    } else {
      divElement.classList.remove('add-scroll');
    }
  }, [caseFieldList])
  const changeValue = async (v, field) => {
    let value = [];
    value.push({ name: field.name, value: v, id: field.id });
    value = mergeArray(caseFieldList, value).filter(item => item.hasOwnProperty('value'));

    const dataUpdate = {
      caseId: childCaseSelect?.caseId,
      caseTypeId: childCaseSelect?.caseType?.id,
      value: value,
    };
    try {
      const res = await (idToUpdate ? FieldValueService.update(Number(idToUpdate), dataUpdate) : FieldValueService.create(dataUpdate));
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        fetchFieldValueByCaseId();
        dispatch(Message.Success.Show("Update Successfully"));
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  return (
    <div className="widget-item">
      <div className="widget-item_header">
        <h6 className="m-0 text-white">{childCaseSelect ? childCaseSelect.caseName + ' Preview' : 'Child Case Preview'}</h6>
      </div>
      <div
        className="d-flex"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <div className="vstack p-3">
          {childCaseSelect && (
            <CaseStatusField
              title="Status"
              caseObject={childCaseSelect}
              setValue={handleChangeStatus}
            />
          )}
          <div className="list-fields gap-2 " style={{ height: 'auto' }}>
            {(childCaseSelect && caseFieldList.length > 0) && (
              <h6 className="fw-semibold d-flex align-items-center pt-2"><strong>Case Fields</strong></h6>
            )}

            <div className="add-scroll" ref={divRef}>
              {caseFieldList && caseFieldList.map((field, index) => (
                <DynamicInput
                  key={index}
                  text={field.name}
                  labelCustom={field.type === 'Date Time' && field.name}
                  inputType={field.type}
                  label={field.name}
                  value={field.value}
                  placeholder={field.placeholder}
                  change={(v) => changeValue(v, field)}
                  helperText={null}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default subCasePreview;
