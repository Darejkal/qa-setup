import React from "react";

export default function DataTableCell({ label }) {
  const labelDisplay = label ?? "N/A";
  return (
    <div
      className="d-flex overflow-hidden fa-ellipsis-h"
      style={{ textOverflow: "ellipsis" }}
      title={labelDisplay}
    >
      {labelDisplay}{" "}
    </div>
  );
}
