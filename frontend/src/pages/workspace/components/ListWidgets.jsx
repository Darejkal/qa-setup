import React, { useEffect, useMemo, useRef, useState } from "react";
// import GridLayout from "react-grid-layout";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import ListContent from "./listContent";
import ListSubCase from "./listSubCase";
import CaseInfo from "./caseInfo";
import ContentInfo from "./contentInfo";
import FilePreview from "./filePreview";
import Comment from "./comment";
import styles from "./styles";
import CaseService from "services/caseServices";
import "./style.scss";

const ReactGridLayout = WidthProvider(Responsive);

const ListWidgets = ({ layout, setLayout, caseObject, setCaseObject, rootCase }) => {
  const onLayoutChange = (newLayouts) => {
    setLayout(newLayouts);
  };

  const [childCaseSelect, setChildCaseSelect] = React.useState(caseObject);
  const [contentSelect, setContentSelect] = React.useState(null);
  const [listContent, setListContent] = React.useState(null);
  const [fileSelect, setFileSelect] = React.useState(null);
  const [updated, setUpdated] = useState(Date.now());

  const selectCase = (id) => {
    CaseService.fetchById(id).then((res) => {
      setChildCaseSelect(res.data);
      setContentSelect(null);
      setFileSelect(null);
      setCaseObject(res.data);
    });
  };

  const setContentIdSelect = (content) => {
    setContentSelect(content);
  };

  return (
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
          onLayoutChange={onLayoutChange}
          // margin={[5, 5]}
        >
          <div key="1" style={styles.box}>
            <ListContent
              caseObject={childCaseSelect}
              setCaseObject={setChildCaseSelect}
              setContentSelect={setContentIdSelect}
              setFileSelect={setFileSelect}
              contentSelected={contentSelect}
              fileSelected={fileSelect}
              listContent={listContent}
              setListContent={setListContent}
              setUpdated={setUpdated}
            />
          </div>
          <div key="2" style={styles.box}>
            <ListSubCase
              rootCase={rootCase}
              caseObject={caseObject}
              setCaseObject={setCaseObject}
              selectCase={selectCase}
              updated={updated}
            />
          </div>
          <div key="3" style={styles.box}>
            <CaseInfo caseObject={caseObject} setCaseObject={setCaseObject} setUpdated={setUpdated}/>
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
          <div key="7" style={styles.box} id="myDiv">
            <Comment caseObject={caseObject} setUpdated={setUpdated}/>
          </div>
        </ReactGridLayout>
      </div>
    </div>
  );
};

export default ListWidgets;
