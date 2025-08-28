import React, { useEffect, useRef, useState } from "react";
import { Card, ProgressBar } from "react-bootstrap";
import FieldValueService from "services/caseTypeServiceFolder/fieldValueServices";
import "../style.scss";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import { getData } from "helpers/responseServices";
import FileStorageService from "services/fileStorageService";
import { getUser } from "services/localStorage";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ConfirmDelete from "components/Dialog/confirmDelete";
import ListFile from "./listFiles";
import Header from "./header";

const ListContent = ({
  caseObject,
  setContentSelect,
  setFileSelect,
  contentSelected,
  fileSelected,
  listContent,
  setListContent,
  setUpdated,
}) => {
  const dispatch = useDispatch();
  const [currentContentIndex, setCurrentContentIndex] = useState(null);
  const [openConfirmDeleteContent, setOpenConfirmDeleteContent] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [isCreated, setIsCreated] = useState(false);
  const fetchContents = async (contentIndex, uploadedFileIndex) => {
    try {
      setIsLoading(true);
      const [getContents, getAttachments] = await Promise.all([
        FieldValueService.getFieldValuesByCaseId(caseObject.caseId),
        FileStorageService.getAttachmentsByCaseId(caseObject.caseId),
      ]);
      const { data: contents } = getData(getContents);
      const { data: attachments } = getAttachments;
      const contentsNew = contents.filter((content) => content.contentType);

      contentsNew.forEach((content) => {
        content.files =
          attachments.filter(
            (attachment) => attachment.contentId?.toString() === content.id
          ) || [];
      });
      setListContent(contentsNew);
      if (uploadedFileIndex) {
        setContentSelect(contentsNew[contentIndex]);
        setFileSelect(contentsNew[contentIndex].files[uploadedFileIndex]);
      } else {
        if (contentsNew?.length) {
          if (isCreated) {
            setContentSelect(contentsNew[contentsNew.length - 1]);
            if (contentsNew[contentsNew.length - 1].files?.length) {
              setFileSelect(contentsNew[contentsNew.length - 1].files[0]);
            };
          } else {
            setContentSelect(contentsNew[0]);
          }
        }
        if (contentsNew?.[0]?.files?.length && !isCreated) {
          setFileSelect(contentsNew[0].files[0]);
        }
      }
      setIsLoading(false);
    } catch (error) {
      dispatch(Message.Error.Show("Error fetching content"));
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContents();
  }, [caseObject]);

  const handleUploadButtonClick = (index) => {
    if (fileInputRef.current) {
      setCurrentContentIndex(index);
      fileInputRef.current.click();
    }
  };

  const handleUpload = async (e, ctIndex) => {
    try {
      let files = e.target.files;
      let index = currentContentIndex;
      if (ctIndex || ctIndex === 0) {
        files = e.dataTransfer.files;
        index = ctIndex;
      }
      const list = [...listContent];
      if (!list[index].files) {
        list[index].files = [];
      }
      const fileIndex = list[index].files.length;
      const formData = new FormData();
      const user = JSON.parse(getUser());
      const path = `${user.company}/Case/${caseObject.caseId}/${list[index].id}`;
      formData.append("caseId", caseObject.caseId);
      formData.append("contentId", list[index].id);
      formData.append("path", path);
      Array.from(files).forEach((f) => {
        list[index].files.push({
          fileName: f.name,
        });
        formData.append("attachments", f);
      });
      setListContent(list);
      setIsLoading(true);
      await FileStorageService.upload(formData);
      fetchContents(index, fileIndex);
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const confirmDeleteContentDialog = (contentIdx) => {
    setCurrentContentIndex(contentIdx);
    setOpenConfirmDeleteContent(true);
  };

  const handleRemoveContent = async () => {
    try {
      setOpenConfirmDeleteContent(false);
      const list = [...listContent];
      const contentIdx = currentContentIndex;
      const content = list[contentIdx];
      await FieldValueService.removeCaseContent(content.id);
      list.splice(contentIdx, 1);
      setListContent(list);
      setUpdated(Date.now());
      setIsCreated(false);
      if (contentSelected?.id !== content.id) {
        setContentSelect(contentSelected);
        setFileSelect(contentSelected?.files[0] || null);
      } else {
        setContentSelect(list[0]);
        setFileSelect(list[0]?.files[0] || null);
      }
    } catch (err) {
      dispatch(Message.Error.Show("Error removing content"));
    }
  };

  const [isDragging, setIsDragging] = useState(null);
  const handleDragOver = (e, index) => {
    e.preventDefault();
    setIsDragging(index);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(null);
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    setIsDragging(null);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleUpload(e, index);
    }
  };
  const handleClickContent = (content) => {
    setContentSelect(content);
    if (content.files?.length) {
      setFileSelect(content.files[0]);
    } else {
      setFileSelect(null);
    }
  };

  useEffect(() => {
    const result = listContent?.find(
      (item) => Number(item.id) === Number(fileSelected?.contentId)
    );
    setContentSelect(result);
  }, [fileSelected]);

  return (
    <div className="widget-item">
      <Header fetchContents={fetchContents} caseObject={caseObject} setUpdated={setUpdated} setIsCreated={setIsCreated} />
      {isLoading && <ProgressBar className="w-100 mt-1" animated now={100} />}
      <div
        className="d-flex pt-1"
        style={{
          width: "100%",
          flex: 1,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <div className="custom-scrollbar-css vstack p-1 overflow-scroll">
          {listContent &&
            listContent.map((content, index) => (
              <Card
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                className={`custom-card mb-0 p-1 drop-zone ${content.id === contentSelected?.id ? "content-selected" : ""
                  } ${isDragging === index ? "dragging" : ""}`}
                key={content.id}
              >
                <Card.Header
                  className="justify-content-between border-0"
                  style={{ padding: "0px" }}
                >
                  <Card.Title onClick={() => handleClickContent(content)}>
                    {content.contentType.name}
                  </Card.Title>
                  <div>
                    <i
                      className="pi pi-fw pi-upload"
                      title="Upload files"
                      role="button"
                      onClick={() => handleUploadButtonClick(index)}
                    />
                    <i
                      className="pi pi-fw pi-trash text-danger"
                      title="Delete content"
                      role="button"
                      onClick={() => confirmDeleteContentDialog(index)}
                    />
                  </div>
                </Card.Header>
                <ListFile
                  content={content}
                  setFileSelect={setFileSelect}
                  setListContent={setListContent}
                  listContent={listContent}
                  indexContent={index}
                  fileSelected={fileSelected}
                  contentSelect={contentSelected}
                />
              </Card>
            ))}
        </div>
      </div>
      <input
        multiple={true}
        className="d-none"
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
      ></input>
      <ConfirmDelete
        open={openConfirmDeleteContent}
        title={"Remove Content"}
        text={"Are you sure you want to delete this content?"}
        cancel={() => setOpenConfirmDeleteContent(false)}
        onConfirm={handleRemoveContent}
      />
    </div>
  );
};

export default ListContent;
