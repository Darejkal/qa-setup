import React from "react";

export default function DataTableCellV2({ label }) {
  const labelDisplay = label ?? "N/A";
  return (
    <div
      style={{
        whiteSpace: "pre-wrap",
        overflowWrap: "break-word",
        maxWidth: "400px",
        wordBreak: "keep-all",
        wordSpacing: "normal",
        letterSpacing: "normal",
      }}
      title={labelDisplay}
    >
      {labelDisplay}
    </div>
  );
}
