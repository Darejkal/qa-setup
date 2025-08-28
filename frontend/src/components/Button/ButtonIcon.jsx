import React from "react";
import { Button, Tooltip, OverlayTrigger } from "react-bootstrap";
import { ActionType } from "components/Dialog/constant";
export default function ButtonIcon(props) {
  const { action, type, disabled = false, size } = props;

  const [style, setStyle] = React.useState({
    variant: "",
    className: "",
    tooltip: "",
  });

  React.useEffect(() => {
    switch (type) {
      case ActionType.Delete:
        setStyle({
          variant: "danger-transparent",
          className: "ri-delete-bin-line",
          tooltip: "Delete",
        });
        break;
      case ActionType.Details:
        setStyle({
          variant: "primary-transparent",
          className: "bx bx-file",
          tooltip: "Detail",
        });
        break;
      case ActionType.Edit:
        setStyle({
          variant: "secondary-transparent",
          className: "ri-edit-line",
          tooltip: "Edit",
        });
        break;
      case ActionType.Create:
        setStyle({
          variant: "success-transparent",
          className: "ri-add-line",
          tooltip: "Create",
        });
        break;
      case ActionType.Save:
        setStyle({
          variant: "success-transparent",
          className: "ri-save-fill",
          tooltip: "Save",
        });
        break;
      case ActionType.Cancel:
        setStyle({
          variant: "danger-transparent",
          className: "ri-close-circle-fill",
          tooltip: "Cancel",
        });
        break;
      default:
        setStyle({
          variant: "secondary-transparent",
          className: "",
          tooltip: "",
        });
    }
  }, [type]);

  return (
    <OverlayTrigger
      placement="top"
      overlay={<Tooltip className="tooltip-light">{style.tooltip} </Tooltip>}
    >
      <Button
        disabled={disabled}
        variant={style.variant}
        size={size}
        className="btn btn-icon rounded-pill btn-wave"
        onClick={action}
      >
        <i className={style.className}></i>
      </Button>
    </OverlayTrigger>
  );
}
