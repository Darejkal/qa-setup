import React, { useCallback, useEffect, useMemo, useState } from "react";

import { TreeView, TreeItem } from "@mui/x-tree-view";
import GroupHistoryServices from "services/groupHistoryService";
import { treeData } from "./treeGenarate";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import "./styles.scss";
import LabelButton from "components/Button/LabelButton";

export default function GroupHistory(props) {
  const { onClickItem, onDoubleClickItem, width, openDialogHistoryManagement } = props;
  const [listMenu, setListMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getGroupHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await GroupHistoryServices.fetchAll();
      if (res.status === 200 && res.data.code === 2000) {
        setListMenu(res.data.data);
        setIsLoading(false);
      }
    } catch (error) {
      //
    }
  }, []);

  const menuTree = useMemo(() => {
    return treeData(listMenu);
  }, [listMenu]);

  const renderMenuTree = (menuTree) => {
    return menuTree
      .slice()
      .sort((a, b) => {
        return b.name > a.name ? -1 : 1;
      })
      .map((item) => {
        if (item === null) {
          return null;
        }
        return item.children ? (
          <TreeItem
            itemId={item.id}
            label={
              <div className="item-content">
                {item.name.length > 40 ? (
                  <OverlayTrigger placement="top" overlay={<Tooltip>{item.name}</Tooltip>} key={Math.random()}>
                    <span className="item-label fw-bold" style={{ fontSize: "14px" }}>
                      {item.name}
                    </span>
                  </OverlayTrigger>
                ) : (
                  <span className="item-label fw-bold" style={{ fontSize: "14px" }}>
                    {item.name}
                  </span>
                )}
              </div>
            }
            nodeId={String(item.id)}
            expandIcon={<i className="bx bxs-chevron-right"></i>}
            collapseIcon={<i className="bx bxs-chevron-down"></i>}
            className="item-group-history"
            key={item.id}
            onDoubleClick={(e) => {
              onDoubleClickItem(item);
              e.stopPropagation();
            }}
            onClick={(e) => {
              onClickItem && onClickItem(item);
              e.stopPropagation();
            }}
          >
            {renderMenuTree(item.children)}
          </TreeItem>
        ) : (
          <TreeItem
            itemId={item.id}
            label={
              <div className="item-content">
                {item.name.length > 40 ? (
                  <OverlayTrigger placement="top" overlay={<Tooltip>{item.name}</Tooltip>} key={Math.random()}>
                    <span className="item-label fw-bold" style={{ fontSize: "14px" }}>
                      {item.name}
                    </span>
                  </OverlayTrigger>
                ) : (
                  <span className="item-label fw-bold" style={{ fontSize: "14px" }}>
                    {item.name}
                  </span>
                )}
              </div>
            }
            nodeId={String(item.id)}
            className="item-group-history"
            key={item.id}
            onDoubleClick={(e) => {
              onDoubleClickItem(item);
              e.stopPropagation();
            }}
            onClick={(e) => {
              onClickItem && onClickItem(item);
              e.stopPropagation();
            }}
          />
        );
      });
  };

  useEffect(() => {
    getGroupHistory();
  }, [getGroupHistory]);

  return (
    <>
      {isLoading ? (
        <div className="spinner-border me-2 text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      ) : (
        <div style={{ width: width }}>
          <div className="d-flex align-items-center justify-content-between">
            <h5 className="text-uppercase text-primary">Group history</h5>
            <div className="d-flex flex-wrap gap-2 me-2">
              <LabelButton
                onClick={() => openDialogHistoryManagement(true)}
                style={{ marginRight: 12 }}
                text="management"
                iconClass="las la-history fs-22 "
              />
            </div>
          </div>
          <TreeView className="menu-tree" style={{ overflow: "auto" }}>
            {renderMenuTree(menuTree)}
          </TreeView>
        </div>
      )}
    </>
  );
}
