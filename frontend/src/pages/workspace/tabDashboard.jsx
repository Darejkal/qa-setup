import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { Button } from "react-bootstrap";

import { setSession } from "services/localStorage";
import { layoutDashboard, key_layout } from "./constant";
import CaseService from "services/caseServices";
import { Message } from "components/Dialog/utils";

import styles from "./components/styles";
import "react-grid-layout/css/styles.css";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "./components/style.scss";
import ListSubCase from "./components/listSubCase";
import CaseInfo from "./components/caseInfo";

import { Responsive, WidthProvider } from "react-grid-layout";

const ReactGridLayout = WidthProvider(Responsive);

export default function TabDashboard({caseObject, setCaseObject, updated, setUpdated}) {
  const dispatch = useDispatch();
  const layoutInit = localStorage.getItem(key_layout) ? JSON.parse(localStorage.getItem(key_layout)) : layoutDashboard;
  const { alias } = useParams();
  const id = alias.split("-").length > 1 ? alias.split("-")[1] : alias;

  const [layout, setLayout] = useState(layoutInit);
  const [layoutOrigin, setLayoutOrigin] = useState(layoutInit);
  const [isEditing, setIsEditing] = useState(false);
  const [rootCase, setRootCase] = useState(null);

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
    setSession(key_layout, JSON.stringify(layout));
    setLayout(layout);
    setIsEditing(false);
  };

  const selectCase = (id) => {
    CaseService.fetchById(id).then((res) => {
      setCaseObject(res.data);
    });
  };

  const fetchCaseObject = async (id) => {
    try {
      const res = await CaseService.fetchById(id);
      setCaseObject(res.data);
      setRootCase(res.data);
    } catch (error) {
      dispatch(Message.Error.Show(error.response.data.message));
    }
  };
  useEffect(() => {
    if (isNaN(Number(id))) {
      return;
    }
    fetchCaseObject(id);
  }, []);
  useEffect(() => {
    // console.log("caseObject", caseObject);
  }, [caseObject]);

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
            </ReactGridLayout>
          </div>
        </div>
      )}
    </>
  );
}
