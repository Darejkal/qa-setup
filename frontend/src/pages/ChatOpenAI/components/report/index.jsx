import React from "react";
import "react-quill/dist/quill.snow.css";
import "./quill.css";
import "../styles.scss";
import Actions from "./actions";
import ModalEdit from "./modalEdit";
import Header from "./header";
import MainReport from "./mainReport";

export default function Report({ setting, setSetting, sendChat, width, taskSelect }) {
  const [selectArrStr, setSelectArrStr] = React.useState([]);
  const [isOpenPopup, setIsOpenPopup] = React.useState(false);

  if (!document.all) document.captureEvents(Event.MOUSEUP);

  const generateStyle = () => {
    if (setting.isOpenRightPanel)
      return {
        minWidth: "unset",
        maxWidth: "unset",
        height: "calc(100vh - 5rem)",
      };

    return {
      maxWidth: "0px",
      minWidth: "0px",
      width: "0px",
      padding: "0px",
      margin: "0px",
      border: "0px !important",
      height: "calc(100vh - 5rem)",
    };
  };

  const openPopup = () => {
    setIsOpenPopup(true);
  };

  const quill = React.useRef();

  const paragraph = document.getElementById("quillRef");
  if (paragraph) {
    paragraph.addEventListener("click", (event) => {
      if (event.target.tagName === "A") {
        const link = event.target;
        if (!link.classList.contains("ql-preview")) {
          const tooltip = document.querySelector(".ql-tooltip");
          tooltip.style.top = link.offsetTop + link.offsetHeight + "px";
          // use quill-editor offsetLeft
          // const tooltipWidth = tooltip.offsetWidth;
          // tooltip.style.left = link.offsetLeft + (link.offsetWidth - tooltipWidth) / 2 - 150 + "px";

          event.preventDefault();
        }
      }
    });
  }

  return (
    <div className="chat-info border" style={generateStyle()}>
      <input type="text" id="input-select-text" style={{ display: "none" }} />
      <div
        className="row"
        style={{
          display: "flex",
          justifyContent: "right",
          padding: "0px 20px",
        }}
      >
        <Header
          setting={setting}
          setSetting={setSetting}
          quill={quill}
          openPopup={openPopup}
        />
      </div>
      <MainReport
        setting={setting}
        setSetting={setSetting}
        quill={quill}
        setSelectArrStr={setSelectArrStr}
        // taskSelect={taskSelect}
      />
      <Actions
        width={width}
        setting={setting}
        setSetting={setSetting}
        sendChat={sendChat}
        setSelectArrStr={setSelectArrStr}
        selectArrStr={selectArrStr} 
        // taskSelect={taskSelect}
      />
      <ModalEdit
        isShow={isOpenPopup}
        setIsShow={setIsOpenPopup}
        setSetting={setSetting}
        setting={setting}
      />
    </div>
  );
}
