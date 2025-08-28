import React from "react";
import { Button } from "react-bootstrap";
import { saveAs } from "file-saver";
import * as quillToWord from "quill-to-word";
import "react-quill/dist/quill.snow.css";
import "./quill.css";
import "../styles.scss";
import * as cheerio from "cheerio";
import * as mammoth from "mammoth";

export default function Header({ setting, setSetting, quill, openPopup }) {
  const importWordFile = () => {
    hiddenFileInput.current.click();
  };

  const formatReportStr = () => {
    const $ = cheerio.load(setting.reportStr);
    const body = $("body");
    let lastChildIndex = body[0].children.length - 1;
    while (lastChildIndex > 0) {
      const lastChild = body[0].children[lastChildIndex];
      if (lastChild.name === "p" && lastChild.children?.length === 1 && lastChild.children[0]?.name === "a") {
        lastChild.attribs.id = "need-to-remove";
        lastChildIndex--;
      } else {
        break;
      }
    }
    $("#need-to-remove").remove();
    const referenceList = $("a");
    const hrefList = [];
    Array.from(referenceList).forEach((ref) => {
      const href = ref.attribs?.href;
      if (!href) return;
      const hrefIndex = hrefList.findIndex((h) => h === href);
      if (hrefIndex === -1) {
        let tmpRef = ref;
        while (tmpRef.children) {
          tmpRef = tmpRef.children[0];
        }
        tmpRef.data = `[${hrefList.length + 1}]`;
        hrefList.push(href);
      } else {
        let tmpRef = ref;
        while (tmpRef.children) {
          tmpRef = tmpRef.children[0];
        }
        tmpRef.data = `[${hrefIndex + 1}]`;
      }
    });
    let outputHTML = $("body").html();
    outputHTML += outputHTML.endsWith("<br></p>") ? "<p>" : "<br><p>";
    // hrefList.forEach((href, index) => {
    //   let title = href.split("&title=")?.[1];
    //   if (title?.length) {
    //     title = decodeURIComponent(title);
    //   }
    //   outputHTML += `<p><a id="test-id" class="list-reference" href="${href}" rel="noopener noreferrer" target="_blank" style="color: rgb(27, 117, 208);">[${index + 1}]: ${title || href}</a></p>`;
    // });

    hrefList.forEach((href, index) => {
      let title = href.split('&title=')?.[1];
      let page = href.split('&pageN=')?.[1];
  
      if (title?.length) {
          title = decodeURIComponent(title);
      }
  
      if (page?.length) {
          page = decodeURIComponent(page);
      }
      let newTitle = title;
      if (page) {
        newTitle += ` (Page ${page})`;
      }
      outputHTML += `<p><a id="test-id" class="list-reference" href="${href}" rel="noopener noreferrer" target="_blank" style="color: rgb(27, 117, 208);">[${index + 1}]: ${newTitle || href}</a></p>`;
    });
    outputHTML += "</p>";
    setSetting({ ...setting, reportStr: outputHTML });
  };

  const export2Word = async () => {
    const quillToWordConfig = {
      exportAs: "blob",
    };
    const docAsBlob = await quillToWord.generateWord(quill.current.editor.getContents(), quillToWordConfig);
    saveAs(docAsBlob, "word-export.docx");
  };

  // const quill = React.useRef();
  const hiddenFileInput = React.useRef();
  const fileChange = async (event) => {
    const file = event.target.files[0];
    if (!file || !file.name.endsWith(".docx")) {
      window.alert("Please input docx file.");
      return;
    }
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      if (result.messages.length > 0) {
        console.warn("Conversion warnings:", result.messages);
      }
      setSetting({ ...setting, reportStr: result.value });
    } catch (err) {
      console.error("Error converting file: " + err.message);
    }
    event.target.value = "";
  };

  return (
    <div style={{ width: "160px", display: "flex", justifyContent: "space-around", padding: "0px" }}>
      <input type="file" onChange={fileChange} ref={hiddenFileInput} style={{ display: "none" }} />
      <Button
        onClick={() => formatReportStr()}
        variant="primary"
        type="button"
        className="btn"
        style={{ left: "305px", top: "0px", display: "flex", padding: "5px", width: "32px" }}
      >
        <i title="Build Refresh List" style={{ fontSize: "20px" }} className="ri-link header-link-icon"></i>
      </Button>
      <Button
        onClick={() => importWordFile()}
        variant="primary"
        type="button"
        className="btn"
        style={{ left: "305px", top: "0px", display: "flex", padding: "5px", width: "32px" }}
      >
        <i title="Import Word Document" style={{ fontSize: "20px" }} className="ri-file-upload-line header-link-icon"></i>
      </Button>
      <Button
        onClick={() => export2Word()}
        variant="primary"
        type="button"
        className="btn"
        style={{ left: "305px", top: "0px", display: "flex", padding: "5px", width: "32px" }}
      >
        <i title="Export Word Document" style={{ fontSize: "20px" }} className="ri-file-word-line header-link-icon"></i>
      </Button>
      <Button
        onClick={openPopup}
        variant="primary"
        type="button"
        className="btn"
        style={{ left: "305px", top: "0px", display: "flex", padding: "5px", width: "32px" }}
      >
        <i title="Fullscreen Editor" style={{ fontSize: "20px" }} className="ri-fullscreen-line header-link-icon"></i>
      </Button>
    </div>
  );
}
