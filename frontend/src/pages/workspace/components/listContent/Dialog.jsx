import * as React from "react";
import { Col, Card, ProgressBar } from "react-bootstrap";
import { useDispatch } from "react-redux";
import ActionDialog from "components/Dialog/actionDialog";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import ContentTypeService from "services/contentTypeServices";
import { getData } from "helpers/responseServices";
import FieldValueService from "services/caseTypeServiceFolder/fieldValueServices";
import { Message } from "components/Dialog/utils";
import ListFile from "./listFiles";
import SingleSelect from "components/input/singleSelect";
import FileStorageService from "services/fileStorageService";
import { getUser } from "services/localStorage";
import DynamicInput from "components/input/WithLabel/DynamicInput";

export default function DialogFieldValue({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  caseObject,
}) {
  const [contentTypeSelected, setContentTypeSelected] = React.useState(null);
  const [contentTypeList, setContentTypeList] = React.useState([]);
  const [contentData, setContentData] = React.useState(null);
  const [typeError, setTypeError] = React.useState(
    "Please select content type to finish create content"
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [fields, setFields] = React.useState([]);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!openDialog) return;
    setIsLoading(false);
    setContentData(null);
    setTypeError("Please select content type to finish create content");
    setContentTypeSelected(null);
    fetchAllContentTypes();
  }, [openDialog]);

  const dispatch = useDispatch();

  const validateForm = () => {
    let isValid = true;
    if (!contentTypeSelected) {
      setTypeError("Content type is required");
    }
    return isValid;
  };

  const clearError = () => {
    setTypeError("");
  };

  const fetchAllContentTypes = async () => {
    try {
      const res = await ContentTypeService.fetchAll();
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        const options = data.map((item) => ({
          id: item.id,
          value: item.id,
          label: item.name,
        }));
        setContentTypeList(options);
      } else {
        dispatch(Message.Error.Show("Error when get content-type"));
      }
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  const onOkDialog = async () => {
    if (!contentData.id) return;
    onOk();
  };

  const fetchContent = async () => {
    try {
      setIsLoading(true);
      const [getAttachments] = await Promise.all([
        FileStorageService.getAttachmentsByCaseId(caseObject.caseId),
      ]);
      const { data: attachments } = getAttachments;

      const content = { ...contentData };
      content.files =
        attachments.filter(
          (attachment) => attachment.contentId?.toString() === content.id
        ) || [];
      setContentData(content);
      setIsLoading(false);
    } catch (error) {
      dispatch(Message.Error.Show("Error fetching content"));
      setIsLoading(false);
    }
  };

  const createNewContent = async (selected) => {
    try {
      setIsLoading(true);
      const create = await FieldValueService.create({
        caseId: caseObject.caseId,
        caseTypeId: null,
        contentTypeId: selected.id,
        value: {},
      });
      const { data } = getData(create);
      const getbyCase = await FieldValueService.getFieldValuesByCaseId(
        caseObject.caseId
      );
      const { data: contents } = getData(getbyCase);
      const content = contents.find((ct) => ct.id === data.id);
      setContentData(content);
      setupFields(content);
    } catch (err) {
      setTypeError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const updateContent = async (selected) => {
    setIsLoading(true);
    try {
      await FieldValueService.update(contentData.id, {
        caseId: caseObject.caseId,
        caseTypeId: null,
        contentTypeId: selected.id,
        value: contentData.value,
      });
      const getbyCase = await FieldValueService.getFieldValuesByCaseId(
        caseObject.caseId
      );
      const { data: contents } = getData(getbyCase);
      const content = contents.find((ct) => ct.id === contentData.id);
      content.files = contentData.files;
      setContentData(content);
      setupFields(content);
    } catch (err) {
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  const close = async () => {
    try {
      setIsLoading(true);
      await FieldValueService.removeCaseContent(contentData.id);
      setIsLoading(false);
    } catch (err) {
      //
    } finally {
      clearError();
      onCancel();
    }
  };

  const handleTypeChange = (value) => {
    clearError();
    setContentTypeSelected(value);
    if (!contentData?.id) {
      createNewContent(value);
    } else {
      updateContent(value);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) {
      handleUpload(event);
    }
  };

  const handleUploadButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUpload = async (e) => {
    try {
      let files = e.target.files || e.dataTransfer.files;
      const content = { ...contentData };
      if (!content.files) {
        content.files = [];
      }
      const formData = new FormData();
      const user = JSON.parse(getUser());
      const path = `${user.company}/Case/${caseObject.caseId}/${content.id}`;
      formData.append("caseId", caseObject.caseId);
      formData.append("contentId", content.id);
      formData.append("path", path);
      Array.from(files).forEach((f) => {
        content.files.push({
          fileName: f.name,
        });
        formData.append("attachments", f);
      });
      setIsLoading(true);
      setContentData(content);
      await FileStorageService.upload(formData);
      fetchContent();
    } catch (error) {
      setIsLoading(false);
      console.error("Error uploading file:", error);
    }
  };

  const confirmRemoveFile = async (fileIndex) => {
    try {
      const content = { ...contentData };
      const file = content.files[fileIndex];
      content.files.splice(fileIndex, 1);
      await FileStorageService.removeFile(file.caseAttachmentId, file.path);
      setContentData(content);
    } catch (err) {
      dispatch(Message.Error.Show("Error removing file"));
    }
  };

  const setupFields = (content) => {
    if (!content.contentType) return;
    const f = content.contentType.fields;
    let vl = [];
    f.map((item) => {
      let value = "";
      vl.map((v) => {
        if (v.name === item.name) {
          value = v.value;
        }
      });
      item.value = value;
    });
    setFields(f);
  };

  const changeValue = (v, field) => {
    const newFields = fields.map((item) => {
      if (item.id === field.id) {
        item.value = v;
      }
      return item;
    });
    setFields(newFields);

    const value = [];
    fields.map((item) => {
      value.push({ name: item.name, value: item.value, id: item.id });
    });
    const dataUpdate = {
      value: value,
    };
    ContentTypeService.updateValue(contentData.id, dataUpdate).catch(err => console.log(err));
  };

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title="Add Content"
      handleConfirm={onOkDialog}
      handleCancel={close}
      textCancel={"Cancel"}
      confirmText={"Add"}
      size="lg"
    >
      {isLoading && <ProgressBar animated now={100} />}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Card className="custom-card mb-0 p-1">
              <Card.Header
                className="justify-content-between border-0"
                style={{ padding: "0px" }}
              >
                <Card.Title>Content type</Card.Title>
              </Card.Header>
              <Card.Body className="p-1">
                <SelectionAutoComplete
                  value={contentTypeSelected}
                  options={contentTypeList}
                  helperText={typeError}
                  onChange={handleTypeChange}
                />
              </Card.Body>
            </Card>
          </Col>
          {contentData?.id && (
            <Col xl={12}>
              <Card
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`custom-card mb-0 p-1 drop-zone ${
                  isDragging ? "dragging" : ""
                }`}
              >
                <Card.Header
                  className="justify-content-between border-0"
                  style={{ padding: "0px" }}
                >
                  <Card.Title>Files</Card.Title>
                  <div>
                    <i
                      className="pi pi-fw pi-upload"
                      title="Upload files"
                      role="button"
                      onClick={handleUploadButtonClick}
                    />
                  </div>
                </Card.Header>
                <ListFile
                  content={contentData}
                  confirmRemoveFile={confirmRemoveFile}
                />
              </Card>
            </Col>
          )}
          {contentData?.id && (
            <Col xl={12}>
              <Card className="custom-card mb-0 p-1">
                <Card.Header
                  className="justify-content-between border-0"
                  style={{ padding: "0px" }}
                >
                  <Card.Title>Fields</Card.Title>
                </Card.Header>
                <Card.Body>
                  {fields.map((field, index) => (
                    <DynamicInput
                      key={index}
                      value={field.value}
                      inputType={field.type}
                      label={field.name}
                      placeholder={field.placeholder}
                      change={(v) => changeValue(v, field)}
                      helperText={null}
                    />
                  ))}
                </Card.Body>
              </Card>
            </Col>
          )}
        </div>
      </div>

      <input
        multiple={true}
        className="d-none"
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
      ></input>
    </ActionDialog>
  );
}
