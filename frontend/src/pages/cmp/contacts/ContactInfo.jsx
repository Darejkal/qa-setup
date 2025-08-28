import { Col, Form, Card } from "react-bootstrap";
import DateTimeFieldCustom from "components/input/DateTimeField";
import InputEL from "components/input/Text";
import dayjs from "dayjs";

export default function ContactInfo(props) {
  const { formData, setFormData } = props;
  const onChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      nameError: "",
      [name]: value,
    });
  };

  const dateChange = (date) => {
    setFormData({
      ...formData,
      dob: date,
    })
  };

  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>Contact Information</Card.Title>
      </Card.Header>
      <Card.Body>
        <div className="row gy-4">
          <Col xl={6} lg={6} md={6} sm={12}>
            <InputEL
              label="Full name"
              placeholder="full name"
              name="fullName"
              value={formData.fullName}
              helperText={formData.nameError}
              change={onChange}
            />
          </Col>
          <Col xl={6} lg={6} md={6} sm={12}>
            <InputEL
              label="Company"
              placeholder="company"
              name="company"
              value={formData.company}
              change={onChange}
            />
          </Col>
          <Col xl={6} lg={6} md={6} sm={12}>
            <InputEL
              label="Title"
              placeholder="title"
              name="title"
              value={formData.title}
              change={onChange}
            />
          </Col>
          <Col xl={6} lg={6} md={6} sm={12}>
            <Form.Label htmlFor="input-number">Date of Birth</Form.Label>
            <DateTimeFieldCustom
              label="Date of birth"
              dateTimeValue={formData.dob? dayjs(formData.dob): null}
              showTimeSelect={false}
              handleChange={dateChange}
              dateFormat="yyyy-MM-dd"
            />
          </Col>
        </div>
      </Card.Body>
    </Card>
  );
}
