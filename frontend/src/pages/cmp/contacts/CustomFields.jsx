import {
  Col,
  Card,
  Button,
} from "react-bootstrap";
import InputEL from "components/input/Text";

export default function CustomFields(props) {
  const { formData, setFormData } = props;
  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>Custom Fields</Card.Title>
      </Card.Header>
      <Card.Body>
        {formData.customFields.map((item, index) => (
          <div className="row gy-3 mb-2" key={index}>
            {/* <Col xl={3}>
              <SelectionAutoComplete
                options={typeOptions}
                value={item.type}
                helperText={item.typeError}
                // onChange={(event) => typeChange(event, index)}
              />
            </Col> */}
            <Col xl={11}>
              <InputEL
                placeholder="Input custom field"
                value={item.value}
                // change={(event) => valueChange(event, index)}
                // helperText={item.valueError}
                name="value"
              />
            </Col>
            <Col xl={1}>
              <Button
                variant=""
                type="button"
                className="btn btn-danger btn-sm"
                data-bs-toggle="modal"
                data-bs-target="#modal-new-address"
                // onClick={() => removeItem(index)}
                disabled={formData.customFields?.length <= 1}
              >
                Remove
              </Button>
            </Col>
          </div>
        ))}
        <div className="mt-4">
          <Button
            variant=""
            type="button"
            className="btn btn-primary btn-sm"
            data-bs-toggle="modal"
            data-bs-target="#modal-new-address"
            // onClick={addNewItem}
          >
            <i className="ri-add-line me-1 align-middle fw-semibold d-inline-block"></i>
            Add New
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
