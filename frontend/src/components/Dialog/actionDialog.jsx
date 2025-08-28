import React from "react";
import DialogCustom from "./basicDialog";
import { configs } from "./utils";

export default function ActionDialog(props) {
  const { type, title, confirmText, ...subProps } = props;
  return <DialogCustom {...subProps} {...configs(type, title, confirmText)} />;
}
