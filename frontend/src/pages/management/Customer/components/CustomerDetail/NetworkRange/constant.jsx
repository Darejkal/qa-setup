import React, { useRef, useEffect, useState } from "react";
import { combineText, htmlDecode } from "helpers/string";
import { isParserArray } from "helpers/parse";
import Chip from "components/ChipItem/ChipItem";

export const MSG_VALID = "Valid";
export const TypeNetWork = {
  IP: "IP",
  NETWORK_RANGE: "network range",
  IP_NETMASK: "ip netmask",
};

export const COLUMN_NETWORK_RANGE = [
  {
    field: "id",
    headerName: "ID",
    headerAlign: "center",
    align: "center",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "name",
    headerName: "Name",
    headerAlign: "center",
    align: "left",
    minWidth: 200,
    flex: 1,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      return (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.name)}>
          {htmlDecode(row.original.name)}
        </div>
      );
    },
  },
  {
    field: "value",
    headerName: "Value",
    headerAlign: "center",
    align: "left",
    minWidth: 250,
    flex: 2,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
    Cell: ({ row }) => {
      const chipsWidth = 90;
      const columnRef = useRef(null);
      const [columnWidth, setColumnWidth] = useState(0);

      useEffect(() => {
        if (columnRef.current) {
          setColumnWidth(columnRef.current.getBoundingClientRect().width);
        }
      }, [columnRef]);
      if (isParserArray(row.original.value)) {
        if (columnWidth) {
          const maxChips = Math.floor(columnWidth / chipsWidth);
          const tmpValue = JSON.parse(row.original.value);
          return (
            <div ref={columnRef}>
              {tmpValue.slice(0, Math.min(tmpValue.length, maxChips)).map((item, index) => (
                <Chip key={combineText("tmpValue", index)} text={item} disabled={true} />
              ))}
              {tmpValue.length > maxChips && <span style={{ marginLeft: 8 }}>...</span>}
            </div>
          );
        }
      }
      return (
        <div ref={columnRef} style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={htmlDecode(row.original.value)}>
          {htmlDecode(row.original.value)}
        </div>
      );
    },
  },
];
