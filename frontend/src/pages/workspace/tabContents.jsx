import React, { useState, useEffect } from "react";
import { Button } from "react-bootstrap";

import { setSession } from "services/localStorage";
import { layoutContent, key_content } from "./constant";

import styles from "./components/styles";
import "react-grid-layout/css/styles.css";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "./components/style.scss";
import ListContent from "./components/listContent";
import ContentInfo from "./components/contentInfo";
import FilePreview from "./components/filePreview";

import { Responsive, WidthProvider } from "react-grid-layout";

const ReactGridLayout = WidthProvider(Responsive);

export default function TabContents({caseObject, setCaseObject, setUpdated}) {
  const layoutInit = localStorage.getItem(key_content) ? JSON.parse(localStorage.getItem(key_content)) : layoutContent;

  const [layout, setLayout] = useState(layoutInit);
  const [layoutOrigin, setLayoutOrigin] = useState(layoutInit);

  const [isEditing, setIsEditing] = useState(false);
  const [contentSelect, setContentSelect] = React.useState(null);
  const [listContent, setListContent] = React.useState(null);
  const [fileSelect, setFileSelect] = React.useState(null);
  const [childCaseSelect, setChildCaseSelect] = React.useState(null);

  useEffect(() => {
    setChildCaseSelect(caseObject);
    setContentSelect(null);
    setFileSelect(null);
  }, [caseObject]);
  useEffect(() => {
    const list = layout.map((l) => {
      return {
        x: l.x,
        y: l.y,
        w: l.w,
        h: l.h,
        minW: l.minW,
        minH: l.minH,
        i: l.i,
        isBounded: true,
        static: !isEditing,
      };
    });
    setLayout(list);
  }, [isEditing]);

  const onOpenEditing = () => {
    setIsEditing(true);
    setLayoutOrigin(layout);
  };

  const onCancelEditing = () => {
    setIsEditing(false);
    setLayout(layoutOrigin);
  };

  const handleSaveLayout = () => {
    setSession(key_content, JSON.stringify(layout));
    setLayout(layout);
    setIsEditing(false);
  };

  const renderEditButton = () => {
    if (isEditing) {
      return (
        <>
          <Button onClick={onCancelEditing} variant="secondary" className="rounded-pill"> CANCEL</Button>
          <Button variant="primary" onClick={handleSaveLayout} className="rounded-pill">SAVE</Button>
        </>
      );
    }
    return (
      <Button variant="primary" className="btn btn-primary rounded-pill" onClick={onOpenEditing} style={{ padding: '0.1rem 0.85rem' }}>CHANGE LAYOUT</Button>
    );
  };
  return (
    <>
      <div style={{ position: "absolute", top: '112px', right: '32px' }}>
        <div className="d-flex gap-2">{renderEditButton()}</div>
      </div>
      {caseObject && (
        <div style={styles.app}>
          <div style={styles.graph}>
            <ReactGridLayout
              rowHeight={30}
              width={1200}
              verticalCompact={true}
              compactType={'vertical'}
              preventCollision={false}
              draggableHandle=".widget-item_header"
              layouts={{ lg: layout }}
              useCSSTransforms={true}
              breakpoints={{ lg: 1200 }}
              cols={{ lg: 12, md: 12, sm: 12, xs: 12, xxs: 12 }}
              onLayoutChange={setLayout}
              // margin={[5, 5]}
            >
              <div key="1" style={styles.box}>
                <ListContent
                  caseObject={caseObject}
                  setCaseObject={setChildCaseSelect}
                  setContentSelect={setContentSelect}
                  setFileSelect={setFileSelect}
                  contentSelected={contentSelect}
                  fileSelected={fileSelect}
                  listContent={listContent}
                  setListContent={setListContent}
                  setUpdated={setUpdated}
                />
              </div>
              <div key="4" style={styles.box}>
                <ContentInfo
                  caseObject={childCaseSelect}
                  setCaseObject={setCaseObject}
                  contentSelect={contentSelect}
                  listContent={listContent}
                  setListContent={setListContent}
                />
              </div>
              <div key="6" style={styles.box}>
                <FilePreview
                  caseObject={caseObject}
                  setCaseObject={setCaseObject}
                  fileSelect={fileSelect}
                  contentSelect={contentSelect}
                />
              </div>
            </ReactGridLayout>
          </div>
        </div>
      )}
    </>
  );
}
