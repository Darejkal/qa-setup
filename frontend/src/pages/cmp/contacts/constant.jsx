export const CONTACT_COLUMN = [
  {
    field: "fullName",
    headerName: "Name",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "tags",
    headerName: "Tags",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "primaryPhone",
    headerName: "Phone Number",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "primaryEmail",
    headerName: "Email",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
  {
    field: "primaryWebsite",
    headerName: "Website",
    headerAlign: "left",
    align: "left",
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    sortable: true,
  },
];

export const EMAIL_TYPE_OPTIONS = [
  {
    id: "work",
    label: "work",
  },
  {
    value: "home",
    label: "home",
  },
  {
    id: "other",
    label: "other",
  },
];

export const PHONE_TYPE_OPTIONS = [
  {
    id: "work",
    label: "work",
  },
  {
    id: "home",
    label: "home",
  },
  {
    id: "mobile",
    label: "mobile",
  },
  {
    id: "fax",
    label: "fax",
  },
  {
    id: "pager",
    label: "pager",
  },
  {
    id: "skype",
    label: "skype",
  },
  {
    id: "other",
    label: "other",
  },
];

export const WEBSITE_TYPE_OPTIONS = [
  {
    id: "work",
    label: "work",
  },
  {
    value: "personal",
    label: "personal",
  },
  {
    id: "facebook",
    label: "facebook",
  },
  {
    id: "linkedin",
    label: "linkedin",
  },
  {
    id: "twitter",
    label: "twitter",
  },
  {
    id: "other",
    label: "other",
  },
];

export const ADDRESS_TYPE_OPTIONS = [
  {
    id: "work",
    label: "work",
  },
  {
    value: "home",
    label: "home",
  },
  {
    id: "billing",
    label: "billing",
  },
  {
    id: "other",
    label: "other",
  },
];

export const DEFAULT_FORM_DATA = {
  type: "person",
  imgSrc: "",
  fullName: "",
  company: "",
  title: "",
  dob: null,
  emailaddresses: [
    {
      type: "work",
      value: "",
      typeError: "",
      valueError: "",
    },
  ],
  phones: [
    {
      type: "work",
      value: "",
      typeError: "",
      valueError: "",
    },
  ],
  websites: [
    {
      type: "work",
      value: "",
      typeError: "",
      valueError: "",
    },
  ],
  addresses: [
    {
      type: "work",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      typeError: "",
      streetError: "",
    },
  ],
  tags: ["#1"],
  customFields: [
    {
      value: "",
    },
  ],
};