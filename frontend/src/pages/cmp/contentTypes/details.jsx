import * as React from "react";
import { Row, Card, Tab, Col, Nav, Form, Button } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import Pageheader from "components/pageheader/pageheader";
import { PATH_NAME } from "configs";
import { Message } from "components/Dialog/utils";
import TextInput from "components/input/WithLabel/TextInput";
import { getData } from "helpers/responseServices";
import ContentTypeService from "services/contentTypeServices";
import ContentTypeFields from "./contentTypeFields";

export default function ContentTypeDetail() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get("id");
  const { state } = location; // Destructure state from location
  const showCancelButton = state?.showCancel ?? false;
  const [contentTypeData, setContentTypeData] = React.useState({});
  const [helperTextName, setHelperTextName] = React.useState(null);
  const [isEmpty, setIsEmpty] = React.useState(false);

  const fetchById = async () => {
    try {
      const find = await ContentTypeService.fetchById(id);
      const { isSuccess, data } = getData(find);
      if (isSuccess) {
        setContentTypeData(data);
        // if (!data.name?.length) {
        //   setHelperTextName("Choose unique name for content type");
        // }
        if (showCancelButton) {
          if (!data.name) {
            setHelperTextName('Choose unique name for content type');
            setIsEmpty(false)
          } else {
            setHelperTextName(null);
            setIsEmpty(true);
          }
        }
      } else {
        dispatch(Message.Error.Show("Error when get content-type"));
      }
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  React.useEffect(() => {
    fetchById();
  }, []);

  const headings = [{ text: "Content Type", url: PATH_NAME.CONTENT_TYPE }];

  const handleChangeContentTypeName = async (event) => {
    if (!event || event.trim() === "") {
      setHelperTextName("Name is required.");
      return;
    }
    setContentTypeData({ ...contentTypeData, name: event });
    const payload = {
      id: Number(id),
      name: event,
    };
    try {
      const res = await ContentTypeService.update(id, payload);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        setIsEmpty(true);
      }
      return true;
      // if (isSuccess) {
      //   await fetchById();
      // }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        dispatch(Message.Error.Create(error.response.data.message));
      }
      return false;
    } finally {
      setHelperTextName(null);
    }
  };

  const handleDeleteContentType = async () => {
    try {
      const res = await ContentTypeService.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        window.history.back();
        // navigate(`${PATH_NAME.CONTENT_TYPE}`);
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const getDisabledClass = () => {
    if (!isEmpty && showCancelButton) return "disabled opacity-50";
  };

  const handleGoBack = async () => {
    if (showCancelButton && !contentTypeData?.name) {
      await handleDeleteContentType();
    } else {
      window.history.back();
    }
  };

  return (
    <>
      <Pageheader title="" headings={headings} active />
      <Card className="custom-card">
        <Card.Header className="d-flex justify-content-between">
          <Col xl={4}>
            <TextInput
              value={contentTypeData?.name}
              change={(event) => handleChangeContentTypeName(event)}
              helperText={helperTextName ?? null}
            />
          </Col>
          <Col xl={4} className="d-flex flex-direction-row justify-content-end">
            {showCancelButton && (
              <Col xl={2} className="d-flex justify-content-end">
                <Button
                  variant="light"
                  onClick={handleDeleteContentType}
                  className="rounded-pill"
                >
                  Cancel
                </Button>
              </Col>
            )}
            <Col xl={2} className="d-flex justify-content-end">
              <Button
                variant="info"
                onClick={handleGoBack}
                className="rounded-pill"
              >
                Back
              </Button>
            </Col>
          </Col>
        </Card.Header>
        {/* <Card.Body> */}
        <div className={getDisabledClass()}>
          <ContentTypeFields
            contentTypeId={id}
            contentTypeFields={contentTypeData.fields}
          />
        </div>
      </Card>
    </>
  );
}
