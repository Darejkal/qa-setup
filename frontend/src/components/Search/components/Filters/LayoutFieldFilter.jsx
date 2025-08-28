import * as React from "react";

import { combineText } from "helpers/string";
import { MULTIPLE_VALUE_OPERATOR, TWO_VALUE_OPERATOR } from "./constants";
import ChipItem from "components/ChipItem/ChipItem";
import clsx from "clsx";

export default function LayoutFieldFilter(props) {
  const { queriesItem, onDeleteItem, onEditItem, isShowLabel = true, className = "" } = props;

  const getTextForDisplay = (item) => {
    if (item.query_string !== undefined) {
      return `query string is: "${item.query_string}"`;
    }

    let text = `${item.field} ${item.operator} `;
    if (TWO_VALUE_OPERATOR.includes(item.operator) || MULTIPLE_VALUE_OPERATOR.includes(item.operator)) {
      text += `[${item.value.join(", ")}]`;
    } else {
      text += item.value;
    }
    return text;
  };

  const getTextForDisplayShort = (item) => {
    const txt = getTextForDisplay(item);
    return txt.length > 40 ? `${txt.slice(0, 37)}...` : txt;
  };

  return (
    <div className={clsx("vstack mt-2 box-query", className)}>
      {isShowLabel && (
        <div className="d-flex gap-1 mb-1">
          <strong>Field conditions</strong>
        </div>
      )}
      <div className="hstack gap-0 border-0 flex-wrap">
        {queriesItem.length > 0 &&
          queriesItem.map((item, index) => (
            <ChipItem
              key={combineText("queriesItem", index)}
              text={getTextForDisplayShort(item)}
              htmlTitleAttribute={getTextForDisplay(item)}
              onClick={() => onEditItem(index)}
              onDelete={() => onDeleteItem(index)}
            />
          ))}
      </div>
    </div>
  );
}
