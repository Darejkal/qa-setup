import React, { createContext, useCallback, useMemo, useState } from "react";

const ConditionContext = createContext("");

export const usePopupConditionContextValue = (mappedFields) => {
  const [isOpenPopupCondition, setIsOpenPopupCondition] = useState(false);
  const [isOpenPopupQuery, setIsOpenPopupQuery] = useState(false);
  const [defaultField, setDefaultField] = useState("");
  const [selectCondition, setSelectCondition] = useState({});

  const [selectConditionIndex, setSelectConditionIndex] = useState(-1);

  const openPopupCondition = useCallback(({ index = -1, fieldName = "", item }) => {
    setDefaultField(fieldName);
    setSelectConditionIndex(index);
    setIsOpenPopupCondition(true);
    setSelectCondition(item);
  }, []);

  const closePopupCondition = useCallback(() => {
    setDefaultField("");
    setSelectConditionIndex(-1);
    setIsOpenPopupCondition(false);
  }, []);

  const openPopupQuery = useCallback(({ index = -1, item }) => {
    setSelectCondition(item);
    setSelectConditionIndex(index);
    setIsOpenPopupQuery(true);
  }, []);

  const closePopupQuery = useCallback(() => {
    setSelectConditionIndex(-1);
    setIsOpenPopupQuery(false);
  }, []);

  const contextValue = useMemo(() => {
    return {
      isOpenPopupCondition,
      defaultField,
      openPopupCondition,
      closePopupCondition,
      isOpenPopupQuery,
      openPopupQuery,
      closePopupQuery,
      selectConditionIndex,
      selectCondition,
      mappedFields,
    };
  }, [
    isOpenPopupCondition,
    defaultField,
    openPopupCondition,
    closePopupCondition,
    isOpenPopupQuery,
    openPopupQuery,
    closePopupQuery,
    selectConditionIndex,
    selectCondition,
    mappedFields,
  ]);

  return contextValue;
};

export default ConditionContext;
