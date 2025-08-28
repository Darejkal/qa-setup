import { useEffect, useState } from "react";
import {
  Col,
  Form,
  InputGroup,
  Tab,
  Row,
  Card,
  Button,
  Nav,
} from "react-bootstrap";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import TypeValues from "./TypeValues";
import {
  EMAIL_TYPE_OPTIONS,
  PHONE_TYPE_OPTIONS,
  WEBSITE_TYPE_OPTIONS,
  DEFAULT_FORM_DATA,
} from "./constant";
import Addresses from "./Addresses";
import Tags from "./Tags";
import ContactInfo from "./ContactInfo";
import { cloneDeep, omit } from "lodash";
import ContactService from "services/contactService";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";

export default function DialogContact({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  contact,
  contactType = "person",
}) {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    ...cloneDeep(DEFAULT_FORM_DATA),
    type: contactType,
  });

  useEffect(() => {
    if (contact?.contactId) {
      const contactData = {
        ...contact,
        phones: JSON.parse(contact.phones),
        emailaddresses: JSON.parse(contact.emailaddresses),
        websites: JSON.parse(contact.websites),
        addresses: JSON.parse(contact.addresses),
        tags: contact.tags?.split(","),
      };
      setFormData(contactData);
    } else {
      setFormData({ ...cloneDeep(DEFAULT_FORM_DATA), type: contactType });
    }
  }, [contact]);

  useEffect(() => {
    setFormData({
      ...formData,
      type: contactType,
    });
  }, [contactType]);

  const clearError = () => {
    const data = omit(formData, "nameError");
    ["emailaddresses", "phones", "websites", "addresses"].forEach((key) => {
      data[key].forEach((item) => {
        delete item.typeError;
        delete item.valueError;
        delete item.streetError;
      });
    });
    setFormData(data);
  };
  const close = () => {
    onCancel();
    clearError();
  };

  const validateForm = () => {
    let isValid = true;
    const data = cloneDeep(formData);
    if (!data.fullName?.length) {
      data.nameError = "Name cannot be empty";
      isValid = false;
    }
    ["emailaddresses", "phones", "websites"].forEach((key) => {
      data[key].forEach((item) => {
        if (!item.type?.length) {
          item.typeError = "This field is required.";
          isValid = false;
        }
        if (!item.value?.length) {
          item.valueError = "This field is required.";
          isValid = false;
        }
        if (
          key === "emailaddresses" &&
          !/^[a-zA-Z0-9_.+\-]+[\x40][a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(
            item.value
          )
        ) {
          item.valueError = "Please input valid email.";
          isValid = false;
        }
      });
    });
    data.addresses.forEach((address) => {
      if (!address.street?.length) {
        address.streetError = "This field is required.";
        isValid = false;
      }
      if (!address.type?.length) {
        address.typeError = "This field is required";
        isValid = false;
      }
    });
    setFormData(data);
    return isValid;
  };

  const onOkDialog = async () => {
    const isValid = validateForm();
    if (!isValid) return;

    try {
      clearError();
      const payload = omit(
        formData,
        "imgSrc",
        "emailaddresses",
        "phones",
        "websites",
        "addresses",
        "tags",
        "customFields",
        "nameError",
        "primaryPhone",
        "primaryEmail",
        "primaryWebsite",
        "emailaddresses",
        "modifiedOn",
        "modifiedBy"
      );
      payload.emailaddresses = JSON.stringify(formData.emailaddresses);
      payload.phones = JSON.stringify(formData.phones);
      payload.websites = JSON.stringify(formData.websites);
      payload.addresses = JSON.stringify(formData.addresses);
      payload.tags = formData.tags.join(",");
      if (contact?.contactId) {
        payload.contactId = contact.contactId;
        await ContactService.update(payload);
        dispatch(Message.Success.Show("Update contact success"));
      } else {
        await ContactService.create(payload);
        dispatch(Message.Success.Show("Create contact success"));
      }
      
      setFormData(cloneDeep(DEFAULT_FORM_DATA));
      onOk();
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  const onCompanyNameChange = (event) => {
    const { value } = event.target;
    setFormData({
      ...formData,
      fullName: value,
    });
  }

  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title={title}
      handleConfirm={onOkDialog}
      handleCancel={close}
      size="xl"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="row gy-2">
          <Col xl={12}>
            <Row>
              {/* TODO: Add image */}
              {/* <Col xl={12}>
                <div className="mb-0 text-center">
                  <span className="avatar avatar-xxl avatar-rounded">
                    <img src="" alt="" id="profile-img" />
                    <span
                      className="badge rounded-pill bg-primary avatar-badge"
                      onClick={() => {}}
                    >
                      <input
                        type="file"
                        name="photo"
                        className="position-absolute w-100 h-100 op-0"
                        id="profile-change"
                        onChange={() => {}}
                        style={{ display: "none" }}
                      />
                      <i className="fe fe-camera"></i>
                    </span>
                  </span>
                </div>
              </Col> */}
              {contactType === "person" && (
                <Col xl={12}>
                  <ContactInfo formData={formData} setFormData={setFormData} />
                </Col>
              )}

              {contactType === "company" && (
                <Col xl={12}>
                  <Card className="custom-card">
                    <Card.Header className="justify-content-between">
                      <Card.Title>Company Information</Card.Title>
                    </Card.Header>
                    <Card.Body>
                      <div className="row gy-4">
                        <Col xl={6} lg={6} md={6} sm={12}>
                          <InputEL
                            label="Company Name"
                            placeholder="company name"
                            name="fullName"
                            change={onCompanyNameChange}
                            value={formData.fullName}
                            helperText={formData.nameError}
                          />
                        </Col>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              )}

              <Col xl={12}>
                <TypeValues
                  title="Emails"
                  dataPath="emailaddresses"
                  placeholder="email address"
                  formData={formData}
                  setFormData={setFormData}
                  typeOptions={EMAIL_TYPE_OPTIONS}
                />
              </Col>
              <Col xl={12}>
                <TypeValues
                  title="Phones"
                  dataPath="phones"
                  placeholder="phone number"
                  formData={formData}
                  setFormData={setFormData}
                  typeOptions={PHONE_TYPE_OPTIONS}
                />
              </Col>
              <Col xl={12}>
                <TypeValues
                  title="Websites"
                  dataPath="websites"
                  placeholder="website address"
                  formData={formData}
                  setFormData={setFormData}
                  typeOptions={WEBSITE_TYPE_OPTIONS}
                />
              </Col>
              <Col xl={12}>
                <Addresses
                  formData={formData}
                  setFormData={setFormData}
                  typeOptions={WEBSITE_TYPE_OPTIONS}
                />
              </Col>
              <Col xl={12}>
                <Tags formData={formData} setFormData={setFormData} />
              </Col>
              {/* <Col xl={12}>
                    <CustomFields
                      formData={formData}
                      setFormData={setFormData}
                    />
                  </Col>
                  <Col xl={12}>
                    <Billings />
                  </Col> */}
            </Row>
          </Col>
        </div>
      </div>
    </ActionDialog>
  );
}
