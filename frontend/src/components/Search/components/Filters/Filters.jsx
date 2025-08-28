import * as React from "react";

import PopupAddCondition from "./PopupAddCondition";
import LayoutFieldFilter from "./LayoutFieldFilter";
import QuerySearch from "./QuerySearch";
import ConditionContext from "../ConditionContext";
import "./Filters.scss";

export default function Filters(props) {
  const { conditions = [], setConditions, logType } = props;
  const {
    selectCondition,
    selectConditionIndex,
    isOpenPopupCondition,
    openPopupCondition,
    closePopupCondition,
    isOpenPopupQuery,
    openPopupQuery,
    closePopupQuery,
    mappedFields,
  } = React.useContext(ConditionContext);

  const handleDeleteItem = (index) => {
    const filtersUpdate = conditions.filter((_, idx) => index !== idx);
    setConditions(filtersUpdate);
  };

  const handleEditItem = (index) => {
    const condition = conditions[index];
    if (condition.query_string === undefined) {
      openPopupCondition({
        index: index,
        item: condition,
      });
    } else {
      openPopupQuery({
        index: index,
        item: condition,
      });
    }
  };

  return (
    <>
      {isOpenPopupCondition && (
        <PopupAddCondition
          isOpen={isOpenPopupCondition}
          conditions={conditions}
          selectCondition={selectCondition}
          selectConditionIndex={selectConditionIndex}
          fields={mappedFields}
          onCancel={() => closePopupCondition()}
          setConditions={setConditions}
        />
      )}
      {isOpenPopupQuery && (
        <QuerySearch
          isOpen={isOpenPopupQuery}
          selectConditionIndex={selectConditionIndex}
          setConditions={setConditions}
          selectCondition={selectCondition}
          cancelButton={() => closePopupQuery()}
          conditions={conditions}
        />
      )}
      {conditions.length > 0 && (
        <LayoutFieldFilter
          isShowLabel={false}
          onDeleteItem={handleDeleteItem}
          onEditItem={handleEditItem}
          queriesItem={conditions}
          className="advance-search-conditions"
        />
      )}
    </>
  );
}
