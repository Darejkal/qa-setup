import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import { DIALOG_PARSER } from "configs/index";
import InputEL from "components/input/Text";
import ListProperties from "./ListProperties";
import { logSourceTypeSelector } from "../../stores/selector";
import { setOpenDialogByType } from "../../stores/action";
import ButtonDefault from "components/Button/ButtonDefault";
import { Col } from "react-bootstrap";

export default function TabPropertiesConfiguration({ children }) {
  const { properties, is_preprocessor } = useSelector(logSourceTypeSelector);
  const dispatch = useDispatch();
  const handleOpenDialog = (type) => {
    dispatch(setOpenDialogByType(true, type));
  };

  const [filterString, setFilterString] = React.useState("");

  const changeFilterString = (e) => {
    setFilterString(e.target.value);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <Col xl={12}>
        <Modal.Title as="h5">Properties</Modal.Title>
      </Col>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <InputEL style={{ flex: 1 }} placeholder="Filter" maxLength={128} value={filterString} change={(e) => changeFilterString(e)} />
        {!is_preprocessor && <ButtonDefault content=" + " action={() => handleOpenDialog(DIALOG_PARSER.CREATE_PROPERTY)} />}
      </div>
      <ListProperties properties={properties} filter={filterString} />
    </div>
  );
}
