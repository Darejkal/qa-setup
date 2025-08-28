export const SCOPE_OVERVIEW = 1;
export const SCOPE_DEEP_DIVE = 2;
export const SCOPE_INTERNET = 3;

export const SCOPE_LIST = [
  { id: SCOPE_OVERVIEW, label: "Overview" },
  { id: SCOPE_DEEP_DIVE, label: "Deep dive" },
  { id: SCOPE_INTERNET, label: "Internet" },
];

export const modulesReport = {
  toolbar: [
    [{ font: [] }],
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
export const formatsReport = [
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

export const TASH_LIST = [
  {id: 1, label: 'Social Insurance & Labor Acts'},
  {id: 2, label: 'Data Analytics'},
  {id: 3, label: 'HR'},
  {id: 4, label: 'Showroom'},
];
