import MultipleStaticField from "components/input/SearchByStaticField/MultipleStaticField";
import SingleStaticField from "components/input/SearchByStaticField/SingleStaticField";
import React from "react";

const Manual = ({ item, setItem, errorMessage, setMessageError, styleForInputObject }) => {
  if (["in", "notIn"].includes(item.operator)) {
    return (
      <MultipleStaticField
        styleForInputObject={styleForInputObject}
        isShowLabel={false}
        item={item}
        setItem={setItem}
        setMessageError={setMessageError}
        errorMessage={errorMessage}
      />
    );
  }
  return <SingleStaticField isShowLabel={false} item={item} setItem={setItem} errorMessage={errorMessage} setMessageError={setMessageError} />;
};

export default Manual;
