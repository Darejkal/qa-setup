import React, { useEffect, useState } from "react";
import logsServices from "services/logsServices";
import PopupAddCondition from "components/Search/components/Filters/PopupAddCondition";
import LayoutFieldFilter from "components/Search/components/Filters/LayoutFieldFilter";
import { getDataCheckSum } from "helpers/responseServices";
import { defaultValue } from "components/input/SearchByStaticField/Helper";
import LabelButton from "components/Button/LabelButton";

export default function DialogFilterCondition({
  setConditions,
  conditions,
  helperText,
}) {
  const [fields, setFields] = useState([]);
  const getListFields = async () => {
    const response = await logsServices.getFieldsForFilters("parsed_object");
    const { isSuccess } = getDataCheckSum(response);
    if (isSuccess) {
      const listSelect = [];
      for (const element of Object.keys(response.data)) {
        listSelect.push({
          value: element,
          label: element,
          type: response.data[element].type,
          operators: response.data[element].operators,
        });
      }
      setFields(listSelect);
    }
  };
  useEffect(() => {
    getListFields();
  }, []);

  const [selectCondition, setSelectCondition] = useState({});
  const [selectConditionIndex, setSelectConditionIndex] = useState(-1);
  const [isOpenPopupCondition, setIsOpenPopupCondition] = useState(false);
  const addNewCondition = () => {
    const field = fields[0];
    const newCondition = {
      type: field.type,
      field: field.label,
      operator: field.operators[0],
      value: defaultValue({
        type: field.type,
        field: field.label,
        operator: field.operators[0],
      }),
    };
    setSelectCondition(newCondition);
    setSelectConditionIndex(-1);
    setIsOpenPopupCondition(true);
  };
  const handleDeleteItem = (index) => {
    const filtersUpdate = conditions.filter((_, idx) => index !== idx);
    setConditions(filtersUpdate);
  };
  const handleEditItem = (index) => {
    const condition = conditions[index];
    setSelectCondition(condition);
    setSelectConditionIndex(index);
    setIsOpenPopupCondition(true);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <p className="fw-semibold mb-2">Filter</p>
        <LabelButton
          size="sm"
          onClick={addNewCondition}
          text="Add Filter"
          iconClass="bx bx-plus-circle"
        />
      </div>
      {helperText && (
        <div className="forwarding-rule_filter-field_helper-text">
          {helperText}
        </div>
      )}

      {conditions && conditions.length > 0 && (
        <LayoutFieldFilter
          onDeleteItem={handleDeleteItem}
          onEditItem={handleEditItem}
          queriesItem={conditions}
          isShowLabel={false}
        />
      )}

      {isOpenPopupCondition && (
        <PopupAddCondition
          isOpen={isOpenPopupCondition}
          conditions={conditions}
          selectCondition={selectCondition}
          selectConditionIndex={selectConditionIndex}
          fields={fields}
          onCancel={() => setIsOpenPopupCondition(false)}
          setConditions={setConditions}
        />
      )}
    </>
  );
}
