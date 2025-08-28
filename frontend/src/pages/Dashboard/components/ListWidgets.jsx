import React, { useMemo } from "react";
import { getDefaultLayout, getRandomId } from "components/Widget/helpers/formHelpers";
import RGL, { WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import AddWidgetForm from "./AddWidgetForm";
import { Collapse } from "react-bootstrap";
import EmptyWidget from "components/Widget/component/EmptyWidget";
import Widget from "components/Widget/component/Widget";
import "./ListWidgets.scss";

const ReactGridLayout = WidthProvider(RGL);

const getWidgetById = (widgets, id) => {
  return widgets.find((f) => f.id === id);
};

const ListWidgets = ({ isEditing, widgets, layoutData, setLayoutData }) => {
  const layoutList = useMemo(() => {
    const list = layoutData.map((layout) => {
      return {
        x: layout.x,
        y: layout.y,
        w: layout.w,
        h: layout.h,
        minW: layout.minW,
        minH: layout.minH,
        i: layout.key,
        isBounded: true,
        static: !isEditing,
      };
    });
    return list;
  }, [isEditing, layoutData]);

  const onAdd = async (params) => {
    if (!params) return;
    const selectedWidget = widgets.find((f) => f.id === params.id);
    const defaultLayout = getDefaultLayout(selectedWidget);
    const newLayout = { ...defaultLayout, key: getRandomId(), widgetId: params.id };
    setLayoutData([...layoutData, newLayout]);
  };

  const onDelete = (key) => {
    setLayoutData(layoutData.filter((f) => f.key !== key));
  };

  const onLayoutChange = (newLayouts) => {
    const nextLayoutData = newLayouts.map((item) => {
      const existingLayout = layoutData.find((f) => f.key === item.i);
      return { ...item, key: item.i, widgetId: existingLayout.widgetId };
    });
    setLayoutData(nextLayoutData);
  };

  const renderWidget = (key) => {
    const currentLayout = layoutData.find((f) => f.key === key);
    if (!currentLayout) return null;
    const widget = getWidgetById(widgets, currentLayout.widgetId);
    if (!widget)
      return (
        <EmptyWidget
          isEditing={isEditing}
          onDelete={() => {
            onDelete(key);
          }}
        />
      );
    return (
      <Widget
        isEditing={isEditing}
        widget={widget}
        onDelete={() => {
          onDelete(key);
        }}
      />
    );
  };

  return (
    <>
      <Collapse in={isEditing}>
        <div>
          <AddWidgetForm widgets={widgets} layoutData={layoutData} onAdd={onAdd} />
        </div>
      </Collapse>
      <div style={{ width: "100%" }}>
        {!!widgets.length && !!layoutList.length && (
          <ReactGridLayout
            className="list-widgets"
            layout={layoutList}
            cols={12}
            margin={[20, 20]}
            rowHeight={10}
            onLayoutChange={onLayoutChange}
            compactType="horizontal"
            verticalCompact={true}
          >
            {layoutList.map((layout) => (
              <div key={layout.i}>{renderWidget(layout.i)}</div>
            ))}
          </ReactGridLayout>
        )}
      </div>
    </>
  );
};

export default ListWidgets;
