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
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";

export default function Addresses(props) {
  const { formData, setFormData, typeOptions } = props;
  const addNewItem = () => {
    const list = [
      ...formData.addresses,
      {
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
        type: "",
      },
    ];
    setFormData({ ...formData, addresses: list });
  };

  const removeItem = (index) => {
    const list = [...formData.addresses];
    list.splice(index, 1);
    setFormData({ ...formData, addresses: list });
  };
  const typeChange = (e, itemIndex) => {
    const list = [...formData.addresses];
    list[itemIndex].type = e.id;
    list[itemIndex].typeError = "";
    setFormData({ ...formData, addresses: list });
  };

  const textChange = (event, index) => {
    const { name, value } = event.target;
    const list = [...formData.addresses];
    list[index][name] = value;
    if (name === "street") {
      list[index].streetError = "";
    }
    setFormData({ ...formData, addresses: list });
  };

  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>Addresses</Card.Title>
      </Card.Header>
      <Card.Body>
        {formData.addresses.map((address, i) => (
          <div className="row gy-3 mb-2" key={i}>
            <Col xl={3}>
              <SelectionAutoComplete
                options={typeOptions}
                value={address.type}
                helperText={address.typeError}
                onChange={(event) => typeChange(event, i)}
              />
            </Col>
            <Col xl={9}>
              <InputEL
                placeholder="street address"
                name="street"
                value={address.street}
                helperText={address.streetError}
                change={(event) => textChange(event, i)}
              />
            </Col>
            <Col xl={3}>
              <InputEL
                placeholder="city"
                name="city"
                value={address.city}
                change={(event) => textChange(event, i)}
              />
            </Col>
            <Col xl={3}>
              <InputEL
                placeholder="state (province)"
                name="state"
                value={address.state}
                change={(event) => textChange(event, i)}
              />
            </Col>
            <Col xl={3}>
              <InputEL
                placeholder="zip code"
                name="zipCode"
                value={address.zipCode}
                change={(event) => textChange(event, i)}
              />
            </Col>
            <Col xl={2}>
              <InputEL
                placeholder="country"
                name="country"
                value={address.country}
                change={(event) => textChange(event, i)}
              />
            </Col>

            <Col xl={1}>
              <Button
                variant=""
                type="button"
                className="btn btn-danger btn-sm"
                data-bs-toggle="modal"
                data-bs-target="#modal-new-address"
                onClick={() => removeItem(i)}
                disabled={formData.addresses?.length <= 1}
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
            onClick={addNewItem}
          >
            <i className="ri-add-line me-1 align-middle fs-14 fw-semibold d-inline-block"></i>
            Add New
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
