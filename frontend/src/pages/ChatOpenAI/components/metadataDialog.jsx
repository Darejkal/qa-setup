import React, { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant";
import { Document, Page } from "react-pdf";

import { formatDate } from "helpers/timeConvert";
import { FORMAT_TIME } from "configs";

export default function MetaDataDialog({ data, handleClose, isOpen }) {
  // const getFormatDate = (val) => {
  //   val = parseInt(val, 10) * 1000;
  //   if (!val) return "";
  //   return formatDate(val, FORMAT_TIME);
  // };
  const [tmpBody, setTmpBody] = React.useState("");
  const [dateTime, setDateTime] = React.useState("");
  const [pageNumber, setPageNumber] = React.useState(1);
  // useEffect(() => {
  //   if (data) {
  //     setDateTime(data?.node?.metadata?.date);
  //     setTmpBody(data?.node?.metadata?.cite);
  //   } else {
  //     setTmpBody("");
  //   }
  // }, [data]);
  const onDocumentLoadSuccess = (numPages) => {
    setPageNumber(numPages);
  };
  return (
    <ActionDialog
      title={data?.node?.metadata?.filename ?? "Detail"}
      open={isOpen}
      type={ActionType.None}
      handleCancel={handleClose}
      isShowDisplayOk={false}
      size="lg"
    >
      <div>
        <Document file={data?.node?.metadata?.cite_pdf} onLoadSuccess={onDocumentLoadSuccess} type="application/pdf" width="100%" height="100%">
          <Page pageNumber={pageNumber} />
        </Document>
        {/* <figcaption className="mt-0 mb-0 text-muted op-7 fs-13 d-flex justify-content-end">
          <cite title="Source Title">{getFormatDate(dateTime)}</cite>
        </figcaption> */}
        {/* <ReactMarkdown>{tmpBody}</ReactMarkdown> */}
      </div>
    </ActionDialog>
  );
}
