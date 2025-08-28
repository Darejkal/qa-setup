import { Component } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

import "./quill.css";
import React from "react";

export default function QuillEditor({ str, setStr }) {
  const modules = {
    toolbar: [
      [{ font: [] }, { size: [] }],
      ["bold", "italic", "underline", "strike"],
      [{ color: [] }, { background: [] }],
      [{ script: "super" }, { script: "sub" }],
      [{ header: [1, 2, 3, 4, 5, 6, false] }, "blockquote", "code-block"],
      [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
      ["direction", { align: [] }],
      ["link", "image", "formula"],
      ["clean"],
    ],
    clipboard: {
      matchVisual: true,
    },
  };
  const formats = [
    "header",
    "font",
    "size",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
    "image",
    "align",
    "code-block",
    "color",
    "background",
  ];
  return <ReactQuill theme="snow" onChange={setStr} value={str} modules={modules} formats={formats} bounds={".app"} placeholder={"Report"} />;
}
