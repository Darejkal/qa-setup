import React, { useEffect } from "react";
import PerfectScrollbar from "react-perfect-scrollbar";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./quill.css";
import "../styles.scss";
import { modulesReport, formatsReport } from "../../constant";

export default function MainReport({ setting, setSetting, quill, setSelectArrStr, taskSelect }) {
  const setLocalData = (newData) => {
    const key = 'local_report_JhNFNnQTGepnU7B8vNRKw';
    localStorage.setItem(key, newData);
  };

  const quillMouseDown = (e) => {
    if (!isInEditor(e.target)) {
      setSelectArrStr([]);
      return "";
    }
    setSelectArrStr(generateTreeText(e.target, [e.target.innerHTML]));
  };

  const gText = (e) => {
    if (!isInEditor(e.target)) {
      return "";
    }

    let selection = document.all ? document.selection.createRange().text : document.getSelection();
    document.getElementById("input-select-text").value = selection;
    const textSelect = document.getElementById("input-select-text").value;

    if (textSelect === "") {
      return "";
    }

    setSelectArrStr(generateTreeText(e.target, [textSelect]));
  };

  const generateTreeText = (el, arrReturn) => {
    let nearestHeading = findNearestHeading(el);
    if (!nearestHeading) {
      return arrReturn;
    }

    arrReturn.unshift(nearestHeading.innerText);
    const num = parseInt(nearestHeading.tagName.replace("H", ""), 10);

    let elTmp = nearestHeading;
    for (let i = num; i > 0; i--) {
      elTmp = findParent(elTmp, i);
      if (elTmp === null) {
        return arrReturn;
      }

      if (elTmp === null) {
        return arrReturn;
      }
      if (elTmp.innerText) {
        let clNum = parseInt(elTmp.tagName.replace("H", ""), 10);
        if (i - clNum >= 2) {
          i = clNum + 1;
        }
        arrReturn.unshift(elTmp.innerText);
      }
    }
    return arrReturn;
  };

  const findNearestHeading = (el) => {
    if (el.tagName === "LI" || el.tagName === "STRONG") {
      el = el.parentElement;
    }
    const elTagName = el.tagName;
    let headingNum = 0;
    if (["H1", "H2", "H3", "H4", "H5", "H6", "H7"].includes(elTagName)) {
      headingNum = parseInt(elTagName.replace("H", ""), 10);
    }

    let elTmp = el.previousSibling;
    let tagName = "";
    let currentHeadingNum = 0;
    while (true) {
      if (elTmp === null) {
        return null;
      }
      tagName = elTmp.tagName;
      if (tagName === "DIV") {
        return null;
      }
      if (["H1", "H2", "H3", "H4", "H5", "H6", "H7"].includes(tagName)) {
        currentHeadingNum = parseInt(tagName.replace("H", ""), 10);
        if (headingNum && headingNum <= currentHeadingNum) {
          elTmp = elTmp.previousSibling;
          continue;
        }
        return elTmp;
      }
      elTmp = elTmp.previousSibling;
    }
  };

  const findParent = (el, num) => {
    let elTmp = el;
    let tagName = "";
    while (true) {
      if (elTmp === null) {
        return null;
      }
      tagName = elTmp.tagName;
      if (tagName === "DIV") {
        return null;
      }
      if (tagName === "H" + num) {
        elTmp = elTmp.previousSibling;
        continue;
      }
      let clNum = parseInt(tagName.replace("H", ""), 10);
      if (clNum < num) {
        return elTmp;
      }

      elTmp = elTmp.previousSibling;
    }
  };

  const isInEditor = (el) => {
    if (el.className === "ql-editor") {
      return true;
    }
    if (el.tagName === "BODY") {
      return false;
    }

    return isInEditor(el.parentElement);
  };

  useEffect(() => {
    if (setting.reportStr) {
      setLocalData(setting.reportStr);
    }
  }, [setting])
  return (
    <PerfectScrollbar className="custom-scroll">
      <div id="quillRef" style={{ height: "100%" }} onMouseUp={gText} onMouseDown={(e) => quillMouseDown(e)}>
        <ReactQuill
          ref={quill}
          theme="snow"
          onChange={(v, _dd, _e, instance) => {
            setSetting({ ...setting, reportStr: v });
            setLocalData(v);
          }}
          value={setting.reportStr}
          modules={modulesReport}
          formats={formatsReport}
          bounds={".app"}
          placeholder={"Report"}
        />
      </div>
    </PerfectScrollbar>
  );
}
