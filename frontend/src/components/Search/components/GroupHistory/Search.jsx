import React, { useEffect, useState } from "react";
import GroupHistory from "./index";
import searchServices from "services/searchServices";
import { useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import AuditService from "services/auditServices";
import { checkHasRole } from "configs/userRole";
import { Button, Form, InputGroup, ListGroup, OverlayTrigger, Popover, Tooltip } from "react-bootstrap";
import "./styles.scss";

const Typography = (props) => <h5>{props.children}</h5>;

export default function GroupHistorySearch({ type, update, needUpdateHistory, roles, title = "", openDialogHistoryManagement = () => {} }) {
  const role = useSelector(roleSelector);
  const canWrite = () => checkHasRole(roles, role);
  const [listHistory, setListHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = React.useState([]);
  const [groupSelected, setGroupSelected] = useState(null);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const isListHistoryVisible = Boolean(anchorEl);
  const handleCloseHistory = () => {
    setAnchorEl(null);
    setGroupSelected(null);
    setFilteredHistory([]);
  };
  const [searchStr, setSearchStr] = React.useState("");

  const idSelect = isListHistoryVisible ? "simple-popover" : undefined;
  const handleHistoryList = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const getHistory = async () => {
    if (!groupSelected) {
      return;
    }
    const response = await searchServices.fetchHistoryQueryByTypeAndGroupID({
      type,
      group_id: groupSelected?.id,
    });
    if (response.status === 200 && response.data.code === 2000) {
      setListHistory(response.data.data);
      setFilteredHistory(response.data.data);
    }
  };

  const handleChangeKeyValue = (e) => {
    setFilteredHistory(listHistory);
    const vl = e.target.value;
    setSearchStr(vl);

    const filteredItems = listHistory.filter((item) => item.name.toLowerCase().includes(vl.toLocaleLowerCase()));
    if (e.target.value !== "") {
      setFilteredHistory(filteredItems);
    }
  };

  const handleClickHistory = (item) => {
    update(item);
  };

  const handleDeleteHistory = async (item) => {
    const response = await searchServices.deleteHistory(item.id);
    if (response.status === 200 && response.data.code === 2000) {
      getHistory();
      AuditService.addADeletionAudit({
        objectId: item.id,
        objectName: item.name,
        objectType: `${title} - History`,
      });
    }
  };

  useEffect(() => {
    getHistory();
  }, [groupSelected, type, needUpdateHistory]);

  const renderValue = () => {
    if (!groupSelected) {
      return (
        <Typography variant="body2" sx={{ fontWeight: "bold", padding: 1 }}>
          Double click to select group history
        </Typography>
      );
    }
    if (searchStr)
      return (
        <div className="d-flex justify-content-center" style={{ width: "100%" }}>
          <span className="fs-6" variant="body2">
            No match found.
          </span>
        </div>
      );
    return (
      <div className="d-flex justify-content-center" style={{ width: "100%" }}>
        <span className="fs-6" variant="body2">
          No data.
        </span>
      </div>
    );
  };

  return (
    <>
      <div className="popover-content text-truncate">
        <div className="d-flex history-content-container">
          <GroupHistory
            openDialogHistoryManagement={openDialogHistoryManagement}
            onClickItem={(item) => {
              setGroupSelected(item);
            }}
            onDoubleClickItem={(item) => setGroupSelected(item)}
            width="400px"
          />
          <div className="selected pt-0">
            {groupSelected && (
              <div className="vstack">
                <div className="mb-3">
                  <span className="fs-6 mb-2">
                    <strong>Group history selected: </strong>{" "}
                  </span>
                  {groupSelected.name.length > 40 ? (
                    <OverlayTrigger trigger="hover" placement="bottom" overlay={<Tooltip>{groupSelected.name}</Tooltip>} key={Math.random()}>
                      <button className="d-flex m-0 p-0" style={{ background: "none", backgroundColor: "none", border: "none", cursor: "text" }}>
                        <Typography variant="body2" className="group-history-name">
                          {groupSelected.name.substring(0, 35) + "..."}
                        </Typography>
                      </button>
                    </OverlayTrigger>
                  ) : (
                    <span className="fs-6 mb-2">
                      <strong>{groupSelected.name}</strong>
                    </span>
                    // <Typography variant="body2" className="group-history-name">
                    //   {groupSelected.name}
                    // </Typography>
                  )}
                </div>

                <InputGroup className="mb-3">
                  <InputGroup.Text>
                    <i className="bx bx-search"></i>
                  </InputGroup.Text>
                  <Form.Control value={searchStr} onChange={handleChangeKeyValue} placeholder="Enter Name of History Search" />
                </InputGroup>
              </div>
            )}
            {filteredHistory && filteredHistory.length > 0 ? (
              <div style={{ height: "250px", overflow: "auto" }}>
                {filteredHistory.map((item, index) => (
                  <ListGroup className="list-group">
                    <ListGroup.Item
                      type="button"
                      className="d-flex list-group-item list-group-item-action justify-content-between"
                      onClick={() => handleClickHistory(item)}
                    >
                      <OverlayTrigger
                        trigger="hover"
                        placement="top"
                        overlay={
                          <Popover id="tooltip-disabled" className="popover-dark">
                            <Popover.Body>{item.name}</Popover.Body>
                          </Popover>
                        }
                        key={Math.random()}
                      >
                        <span>{item.name.length > 40 ? `${item.name.slice(0, 40)} ...` : item.name}</span>
                      </OverlayTrigger>
                      {canWrite() ? (
                        <OverlayTrigger trigger="hover" placement="bottom" overlay={<Tooltip>Delete history</Tooltip>} key={Math.random()}>
                          <Button
                            variant="danger"
                            size="sm"
                            className="btn btn-icon btn-wave rounded-pill"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteHistory(item);
                            }}
                          >
                            <i className="bi bi-trash"></i>
                          </Button>
                        </OverlayTrigger>
                      ) : (
                        <></>
                      )}
                    </ListGroup.Item>
                  </ListGroup>
                ))}
              </div>
            ) : (
              <div className="d-flex p-2">{renderValue()}</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
