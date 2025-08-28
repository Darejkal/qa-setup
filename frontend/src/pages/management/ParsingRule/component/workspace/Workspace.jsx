import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setRawLog } from "../../stores/action";
import { logSourceTypeSelector } from "../../stores/selector";
import { Col, Row } from "react-bootstrap";
import { Modal } from "react-bootstrap";
import Textarea from "components/input/Textarea";
import ButtonIcon from "components/Button/ButtonIcon";
import { ActionType } from "components/Dialog/constant";

export default function Workspace() {
  const dispatch = useDispatch();

  const [isEdit, setIsEdit] = React.useState(false);
  const { logSourceType } = useSelector(logSourceTypeSelector);
  const [rawLogLocal, setRawLogLocal] = React.useState(logSourceType);

  const saveLogWorkspace = () => {
    dispatch(setRawLog(rawLogLocal));
    setIsEdit(false);
  };
  const cancelInputLog = () => {
    setRawLogLocal(logSourceType);
    setIsEdit(false);
  };

  React.useEffect(() => {
    setRawLogLocal(logSourceType);
  }, [logSourceType]);

  return (
    <Row>
      <Col xl={12}>
        <Modal.Title as="h5">Workspace</Modal.Title>
      </Col>
      <Col xl={12}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div>
            Use sample event payloads to help fine tune the behavior of this Log Source Type. Matches in the payload are highlighted when a property
            is selected. Note: System properties that have not been overridden cannot be highlighted in the workspace.
          </div>
        </div>
      </Col>
      <div style={{ margin: "12px" }}>
        {!isEdit && <ButtonIcon type={ActionType.Edit} action={() => setIsEdit(true)} size="sm" />}
        {isEdit && (
          <div style={{ display: "flex", gap: "12px" }}>
            <ButtonIcon type={ActionType.Save} action={saveLogWorkspace} size="sm" />
            <ButtonIcon type={ActionType.Cancel} action={cancelInputLog} size="sm" />
          </div>
        )}
      </div>
      <Textarea rows={8} disabled={!isEdit} value={rawLogLocal} change={(e) => setRawLogLocal(e)} maxLength={999999999} />
    </Row>
  );
}
