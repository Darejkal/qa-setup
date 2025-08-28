import * as React from "react";

import {
  Button,
  Form,
  InputGroup,
  ListGroup,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import Rodal from "rodal";
import "./SelectFieldDisplay.scss";
import clsx from "clsx";

export default function SelectFieldDisplay({
  fields,
  columnsDefault,
  columnSelected,
  apply,
}) {
  const [fieldLog, setFieldLog] = React.useState([]);
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const [searchStr, setSearchStr] = React.useState("");
  const [numberColumField, setNumberColumField] = React.useState(
    columnSelected.length
  );

  const handleChangeKeyValue = (e) => {
    setFieldLog(fields);
    const vl = e.target.value;
    setSearchStr(vl);

    const filteredItems = fields.filter((item) =>
      item.toLowerCase().includes(vl.toLocaleLowerCase())
    );
    if (e.target.value !== "") {
      setFieldLog(filteredItems);
    }
  };
  const handleOpenDialog = (event) => {
    setIsOpenDialog(true);
  };

  React.useEffect(() => {
    setFieldLog(fields);
  }, [fields]);

  React.useEffect(() => {
    setColumSelect(columnSelected);
    setNumberColumField(columnSelected.length);
  }, [columnSelected]);
  const [columSelect, setColumSelect] = React.useState(columnSelected);
  const pushColum = (field) => {
    if (columSelect.includes(field)) {
      setColumSelect((prev) => prev.filter((item) => item !== field));
    }
    if (!columSelect.includes(field)) {
      setColumSelect([...columSelect, field]);
    }
  };

  React.useEffect(() => {
    if (!isOpenDialog) {
      setSearchStr("");
    }
  }, [isOpenDialog]);

  return (
    <>
      <OverlayTrigger
        placement="bottom"
        overlay={<Tooltip>Show the list field(s)</Tooltip>}
      >
        <Button
          type="button"
          variant="outline-light"
          className="btn  btn-wave rounded-pill"
          onClick={handleOpenDialog}
        >
          Display: {numberColumField} field(s)
        </Button>
      </OverlayTrigger>
      <Rodal
        onClose={() => {
          setIsOpenDialog(false);
          setColumSelect(columnSelected);
        }}
        closeOnEsc
        closeMaskOnClick
        className="dialog-select-fields"
        visible={isOpenDialog}
        animation="slideRight"
      >
        <div className="modal-body">
          <div className="vstack gap-3">
            <div className="hstack gap-3">
              <InputGroup>
                <InputGroup.Text>
                  <i className="bx bx-search"></i>
                </InputGroup.Text>
                <Form.Control
                  value={searchStr}
                  onChange={handleChangeKeyValue}
                  placeholder="Search"
                />
              </InputGroup>
              <div className="hstack btn-list">
                {(fields?.length ?? 0) > 0 &&
                  fields?.length !== columSelect.length && (
                    <Button
                      className="rounded-pill"
                      variant="primary"
                      onClick={() => setColumSelect(fields)}
                    >
                      All
                    </Button>
                  )}
                {(fields?.length ?? 0) > 0 &&
                  fields?.length === columSelect.length && (
                    <Button
                      className="rounded-pill"
                      variant="primary"
                      onClick={() => setColumSelect(columnsDefault)}
                    >
                      Default
                    </Button>
                  )}
                <Button
                  variant="primary"
                  className="btn btn-primary rounded-pill"
                  onClick={() => {
                    apply(columSelect);
                    setNumberColumField(columSelect.length);
                    setIsOpenDialog(false);
                  }}
                >
                  Apply
                </Button>
              </div>
            </div>
            <div className="vstack">
              {fieldLog && fieldLog.length > 0 ? (
                <div className="overflow-auto" style={{ maxHeight: "85vh" }}>
                  <ListGroup className="list-group">
                    {fieldLog.map((item, index) => (
                      <ListGroup.Item
                        action
                        key={index}
                        className={clsx(
                          "list-group-item-action",
                          columSelect.includes(item) && "active"
                        )}
                        onClick={() => pushColum(item)}
                      >
                        <OverlayTrigger
                          placement="bottom"
                          overlay={
                            <Tooltip className="parsed-object-select-fields-tooltip">
                              {item}
                            </Tooltip>
                          }
                        >
                          <span>
                            {item.length > 40
                              ? `${item.slice(0, 40)} ...`
                              : item}
                          </span>
                        </OverlayTrigger>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              ) : (
                <div className="d-flex justify-content-center p-2">
                  <h5>No match found.</h5>
                </div>
              )}
            </div>
          </div>
        </div>
      </Rodal>
    </>
  );
}
