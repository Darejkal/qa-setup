import React from "react";
import DataTableCell from "./DataTableCell";
import DataTableCellV2 from "./DataTableCellV2";

export default function TextFieldCustom(props) {
  const {
    label,
    text,
    labelWidth = "40%",
    textWidth = "60%",
    height = 40,
    wordBreak = "",
    alignItems = "center",
    marginBt = "",
    ellipsis,
    isShowSpace = false,
  } = props;

  const ellipsisStyle = ellipsis
    ? {
        textOverflow: "ellipsis",
        overflow: "hidden",
        whiteSpace: "nowrap",
      }
    : {};

  return (
    <div
      style={{
        display: "flex",
        alignItems: alignItems,
        height: height,
        fontSize: 13,
        color: "#19233C",
        marginBottom: marginBt,
      }}
    >
      <div style={{ width: labelWidth, fontWeight: 600, wordBreak: wordBreak }}>
        {label}:
      </div>
      <div style={{ width: textWidth, wordBreak: wordBreak, ...ellipsisStyle }}>
        {isShowSpace ? (
          <DataTableCellV2 label={text} />
        ) : (
          <DataTableCell label={text} />
        )}
      </div>
    </div>
  );
}
