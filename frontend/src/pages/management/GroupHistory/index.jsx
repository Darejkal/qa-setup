import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { TreeView, TreeItem } from "@mui/x-tree-view";
import GroupHistoryServices from "services/groupHistoryService";
import { USER_ROLE } from "configs";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { ActionType } from "components/Dialog/constant";
import { MENU } from "configs/menuNavbar";
import { treeData } from "./treeGenarate";
import GroupHistoryDialog from "./GroupHistoryDialog";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import GroupHistoryDeleteConfirmDialog from "./GroupHistoryDeleteConfirmDialog";
import LabelButton from "components/Button/LabelButton";

export default function GroupHistoryManagement({ showTitle = true }) {
  const title = MENU.Management.GroupHistory;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const [listMenu, setListMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [item, setItem] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialogConfirmDelete, setOpenDialogConfirmDelete] = useState(false);

  const getGroupHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await GroupHistoryServices.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListMenu(data);
        setIsLoading(false);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }, [dispatch]);

  const menuTree = useMemo(() => {
    return treeData(listMenu);
  }, [listMenu]);

  const renderMenuTree = (menuTree, deep = 1) => {
    return menuTree
      .slice()
      .sort((a, b) => {
        return b.name > a.name ? -1 : 1;
      })
      .map((item) => {
        return item.children?.length ? (
          <TreeItem
            itemId={item.id}
            label={
              <div className="item-content">
                {item.name.length > 40 ? (
                  <OverlayTrigger placement="top" overlay={<Tooltip>{item.name}</Tooltip>} key={Math.random()}>
                    <span className="item-label">{item.name}</span>
                  </OverlayTrigger>
                ) : (
                  <span className="item-label">{item.name}</span>
                )}
                {canWrite() && (
                  <span className="item-icon btn-list">
                    {deep < 4 && (
                      <Button
                        variant="success-transparent"
                        className="btn btn-icon rounded-pill btn-wave"
                        size="sm"
                        onClick={() => {
                          setItem({
                            name: "",
                            parent_id: item.id,
                          });
                          setType(ActionType.Create);
                          setOpenDialog(true);
                        }}
                      >
                        <i className="bx bx-plus-circle"></i>
                      </Button>
                    )}
                    <Button
                      variant="primary-transparent"
                      className="btn btn-icon rounded-pill btn-wave"
                      size="sm"
                      onClick={() => {
                        setItem(item);
                        setType(ActionType.Edit);
                        setOpenDialog(true);
                      }}
                    >
                      <i className="bx bxs-edit"></i>
                    </Button>
                  </span>
                )}
              </div>
            }
            nodeId={String(item.id)}
            expandIcon={<i className="bx bxs-chevron-right"></i>}
            collapseIcon={<i className="bx bxs-chevron-down"></i>}
            className="item-group-history"
            key={item.id}
          >
            {renderMenuTree(item.children, deep + 1)}
          </TreeItem>
        ) : (
          <TreeItem
            itemId={item.id}
            label={
              <div className="item-content">
                {item.name.length > 40 ? (
                  <OverlayTrigger placement="top" overlay={<Tooltip>{item.name}</Tooltip>} key={Math.random()}>
                    <span className="item-label">{item.name}</span>
                  </OverlayTrigger>
                ) : (
                  <span className="item-label">{item.name}</span>
                )}
                {canWrite() && (
                  <span className="item-icon btn-list">
                    {deep < 4 && (
                      <Button
                        variant="success-transparent"
                        className="btn btn-icon rounded-pill btn-wave"
                        size="sm"
                        onClick={() => {
                          setItem({
                            name: "",
                            parent_id: item.id,
                          });
                          setType(ActionType.Create);
                          setOpenDialog(true);
                        }}
                      >
                        <i className="bx bx-plus-circle"></i>
                      </Button>
                    )}
                    <Button
                      variant="primary-transparent"
                      className="btn btn-icon rounded-pill btn-wave"
                      size="sm"
                      onClick={() => {
                        setItem(item);
                        setType(ActionType.Edit);
                        setOpenDialog(true);
                      }}
                    >
                      <i className="bx bxs-edit"></i>
                    </Button>
                    <Button
                      variant="danger-transparent"
                      className="btn btn-icon rounded-pill btn-wave"
                      size="sm"
                      onClick={() => {
                        setItem(item);
                        setOpenDialogConfirmDelete(true);
                      }}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </span>
                )}
              </div>
            }
            nodeId={String(item.id)}
            className="item-group-history"
            key={item.id}
          />
        );
      });
  };

  useEffect(() => {
    getGroupHistory();
  }, [getGroupHistory]);

  return (
    <>
      {showTitle && <Pageheader title={title} heading="Monitoring" active="Parsed Object" />}
      {canWrite() && (
        <div className="d-flex justify-content-end">
          <LabelButton
            style={{ marginRight: 12 }}
            onClick={() => {
              setItem({
                name: "",
                parent_id: 0,
              });
              setType(ActionType.Create);
              setOpenDialog(true);
            }}
            text="Add to Root"
            iconClass="bx bx-plus-circle"
          />
        </div>
      )}
      <div>
        {isLoading ? (
          <div className="spinner-border me-2 text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        ) : (
          <TreeView className="menu-tree">{renderMenuTree(menuTree)}</TreeView>
        )}
      </div>
      <GroupHistoryDeleteConfirmDialog
        title={title}
        item={item}
        isOpen={openDialogConfirmDelete}
        onOk={() => {
          getGroupHistory();
          setOpenDialogConfirmDelete(false);
        }}
        onCancel={() => setOpenDialogConfirmDelete(false)}
      />
      <GroupHistoryDialog
        title={title}
        groupHistory={item}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getGroupHistory();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
