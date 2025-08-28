import React from "react";
import { RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_COMBINATION, GROUP_BY_SELECT, RULE_TYPE_WINDOW } from "./constants";
import { Button, ListGroup, OverlayTrigger, Tooltip } from "react-bootstrap";
import { getDisplayValue } from "components/input/Object/utils";

export default function FieldConditionItem(props) {
  const { data, update, item, index, edit } = props;
  const handleDelete = (index) => {
    const conditionChange = data.secui_rule_content.filter((_, idx) => idx !== index);
    if (index === 0 && conditionChange.length > 0) {
      conditionChange[0].operator_logic = "";
    }
    update({ ...data, secui_rule_content: conditionChange });
  };
  const [conditionText, setConditionText] = React.useState("");
  React.useEffect(() => {
    let text = "";

    let logicStr = "";
    if (index > 0 && [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW].includes(data.type)) {
      logicStr = "(AND) ";
      if (item.operator_logic === "OR") {
        logicStr = "(OR) ";
      }
    }

    if (![3, 4].includes(item.group_by)) {
      text = `${logicStr}${item.field} ${item.operator} ${getDisplayValue(item)} (tab: ${item.tab})`;
    } else {
      text = `${logicStr}${item.field}`;
    }

    if ([RULE_TYPE_WINDOW, RULE_TYPE_STATE_FUL, RULE_TYPE_COMBINATION].includes(data.type)) {
      const gb = GROUP_BY_SELECT.find((i) => i.id.toString() === item.group_by?.toString());
      let gbStr = "None";
      if (gb) {
        gbStr = gb.label;
      }
      text += ` (group by: ${gbStr})`;
    }
    setConditionText(text);
  }, [item, data.type]);

  return (
    <ListGroup.Item
      type="button"
      className="d-flex list-group-item list-group-item-action justify-content-between align-items-center px-2 py-1"
      title="Edit"
      onClick={() => edit(index)}
    >
      <span>{conditionText}</span>
      <OverlayTrigger trigger={["hover", "focus"]} placement="bottom" overlay={<Tooltip>Delete condition</Tooltip>} key={Math.random()}>
        <Button
          variant="danger-transparent"
          size="sm"
          className="btn btn-icon  rounded-pill btn-wave"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(index);
          }}
        >
          <i className="ri-delete-bin-line"></i>
        </Button>
      </OverlayTrigger>
    </ListGroup.Item>
  );
}
