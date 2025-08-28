import * as React from "react";
import { Col, Row, Card } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import { ActionType } from "components/Dialog/constant";
import ContentTypeService from "services/contentTypeServices";
import { CONTENT_TYPE_DEFAULT_DATA } from "./constant";
import ContentTypeFields from "./contentTypeFields";
import { getData } from "helpers/responseServices";
import { cloneDeep, debounce } from "lodash";
import TextInput from "components/input/WithLabel/TextInput";

export default function DialogContentType({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  contentTypeId,
  setContentTypeId,
}) {
  const [nameError, setNameError] = React.useState("");
  const [contentTypeData, setContentTypeData] = React.useState(
    cloneDeep(CONTENT_TYPE_DEFAULT_DATA)
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [tempName, setTempName] = React.useState("");

  const dispatch = useDispatch();

  const validateForm = () => {
    let isValid = true;
    if (!contentTypeData.name?.length) {
      setNameError("Content type name cannot be empty");
      isValid = false;
    }
    return isValid;
  };

  const clearError = () => {
    setNameError("");
  };

  const onOkDialog = async () => {
    const isValid = validateForm();
    if (!isValid) return;
    try {
      if (contentTypeId) {
        await ContentTypeService.update(contentTypeId, {
          name: contentTypeData.name,
        });
        dispatch(Message.Success.Show("Update content type success"));
      } else {
        await ContentTypeService.create({
          name: contentTypeData.name,
        });
        dispatch(Message.Success.Show("Create content type success"));
      }
      clearError();
      setContentTypeId(null);
      setContentTypeData(cloneDeep(CONTENT_TYPE_DEFAULT_DATA));
      onOk();
    } catch (err) {
      dispatch(Message.Success.Show("Error: ", err.message));
    }
  };

  const fetchById = async () => {
    try {
      setIsLoading(true);
      const find = await ContentTypeService.fetchById(contentTypeId);
      setIsLoading(false);
      const { isSuccess, data } = getData(find);
      if (isSuccess) {
        setContentTypeData(data);
        if (!data.name?.length) {
          setNameError("Enter name to finish create content type");
        }
      } else {
        dispatch(Message.Error.Show("Error when get content-type"));
      }
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  React.useEffect(() => {
    if (!openDialog) return;
    if (contentTypeId) {
      fetchById();
    } else {
      setContentTypeData(cloneDeep(CONTENT_TYPE_DEFAULT_DATA));
    }
  }, [openDialog]);

  const close = () => {
    clearError();
    onCancel(contentTypeData);
  };

  const handleNameChange = (value) => {
    clearError();
    setTempName(contentTypeData.name);
    setContentTypeData({
      ...contentTypeData,
      name: value,
    });
    updateName(contentTypeId, value);
  };

  const updateName = (id, value) => {
    if (!value.length) return;
    ContentTypeService.update(id, { name: value })
    .then(() =>  setTempName(value))
    .catch((err) => {
      const message = err?.response?.data?.message || "Update name error";
      setNameError(message);
    });
  };
  const getDisabledClass = () => {
    if (!contentTypeData?.name?.length || nameError.length) return "disabled opacity-50";
  };

  const onNameCancel = () => {
    setContentTypeData({
      ...contentTypeData,
      name: tempName,
    });
  }

  return (
    <ActionDialog
      isLoading={isLoading}
      type={type}
      open={openDialog}
      title={title}
      // handleConfirm={type === ActionType.Create ? onOkDialog : null}
      handleCancel={close}
      textCancel={null}
      size="xl"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Row>
              <Col xl={12}>
                {/* <InputEL
                  label="Name"
                  placeholder="Input content type name"
                  value={contentTypeData.name}
                  change={handleNameChange}
                  helperText={nameError}
                /> */}

                <TextInput
                  placeholder="Input content type name"
                  value={contentTypeData.name}
                  change={handleNameChange}
                  helperText={nameError}
                  onCancel={onNameCancel}
                />
              </Col>

              <Col xl={12} className={getDisabledClass()}>
                <ContentTypeFields
                  contentTypeData={contentTypeData}
                  fetchContentType={fetchById}
                ></ContentTypeFields>
              </Col>
            </Row>
          </Col>
        </div>
      </div>
    </ActionDialog>
  );
}
