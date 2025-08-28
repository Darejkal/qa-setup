import React, { useState, useMemo, useRef, useEffect } from "react";
// mui
import useWidgetList from "components/Widget/hooks/useWidgetList";
import ListWidgets from "./components/ListWidgets";
import WidgetServices from "services/widgetServices";
import AuditService from "services/auditServices";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { USER_ROLE } from "configs";
import { Button, Row, Col } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";

export default function Dashboard() {
  const { widgets, layouts, refreshLayout } = useWidgetList();
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = () => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  };
  const [isEditing, setIsEditing] = useState(false);
  const refInitialLayout = useRef({ isIniit: false, layouts: [] });
  const [layoutData, setLayoutData] = useState([]);

  const onSaveLayout = async (layouts) => {
    const params = { name: "test", data: JSON.stringify(layouts) };
    try {
      const response = await WidgetServices.saveLayouts(params);
      if (response.status === 200 && response.data.code === 2000) {
        dispatch(enqueueSnackbarAction({ key: "", message: "Saved Successfully", variant: "success" }));
        refreshLayout();
        setIsEditing(false);

        AuditService.addAModificationAudit({
          objectName: "layout",
          objectType: "Dashboard",
        });
      }
    } catch {
      //
    }
  };

  useEffect(() => {
    if (layouts.length > 0 && !refInitialLayout.current.isIniit) {
      refInitialLayout.current.isIniit = true;
      refInitialLayout.current.layouts = layouts;
    } else {
      refInitialLayout.current.isIniit = false;
      refInitialLayout.current.layouts = layouts;
    }
    setLayoutData(layouts);
  }, [layouts]);

  const isLayoutHasChanged = useMemo(() => {
    const keyPairs = ["x", "y", "w", "h", "minW", "minH"];
    if (refInitialLayout.current.layouts.length && refInitialLayout.current.layouts.length !== layoutData.length) return true;
    for (const value of layoutData) {
      const currentLayout = value;
      const initLayout = refInitialLayout.current.layouts.find((f) => f.key === currentLayout.i);
      if (!initLayout) {
        return true;
      }
      for (const tmpValue of keyPairs) {
        const key = tmpValue;
        if (currentLayout[key] !== initLayout[key]) {
          return true;
        }
      }
    }
    return false;
  }, [layoutData]);

  const onOpenEditing = () => {
    setIsEditing(true);
  };

  const onCancelEditing = () => {
    setIsEditing(false);
    setLayoutData(refInitialLayout.current.layouts);
  };

  const handleSaveLayout = () => {
    const params = layoutData.map((layout) => {
      return { x: layout.x, y: layout.y, w: layout.w, h: layout.h, minW: layout.minW, minH: layout.minH, widgetId: layout.widgetId };
    });
    onSaveLayout(params);
  };

  const renderEditButton = () => {
    if (!canWrite()) return null;
    if (isEditing) {
      return (
        <>
          <Button onClick={onCancelEditing} variant="secondary" className="rounded-pill">
            CANCEL
          </Button>
          {isLayoutHasChanged && (
            <Button variant="primary" onClick={handleSaveLayout} className="rounded-pill">
              SAVE
            </Button>
          )}
        </>
      );
    }
    return (
      <Button variant="primary" className="btn btn-primary rounded-pill" onClick={onOpenEditing}>
        EDIT
      </Button>
    );
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Pageheader title="Dashboard" />
        <div className="d-flex gap-2">{renderEditButton()}</div>
      </div>
      <ListWidgets isEditing={isEditing} widgets={widgets} layoutData={layoutData} setLayoutData={setLayoutData} />
    </>
  );
}
