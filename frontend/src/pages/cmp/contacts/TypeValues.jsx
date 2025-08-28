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
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import InputEL from "components/input/Text";
import { useState } from "react";

export default function TypeValuePairs(props) {
  // const [ emailList, setEmailList ] = useState(emails);
  const {formData, dataPath, setFormData, title, typeOptions, placeholder} = props;

  const addNewItem = () => {
    const list = [
      ...formData[dataPath],
      {
        type: "",
        value: "",
        typeError: "",
        valueError: "",
      }
    ]
    setFormData({...formData, [dataPath]: list});
  };

  const removeItem = (index) => {
    const list = [...formData[dataPath]];
    list.splice(index, 1);
    setFormData({...formData, [dataPath]: list});
  }
  const valueChange = (e, itemIndex) => {

    const value = e.target.value;
    const list = [...formData[dataPath]];
    list[itemIndex].value = value;
    list[itemIndex].valueError = "";
    setFormData({...formData, [dataPath]: list});
  }
  const typeChange = (e, itemIndex) => {
    const list = [...formData[dataPath]];
    list[itemIndex].type = e.id;
    list[itemIndex].typeError = "";
    setFormData({...formData, [dataPath]: list});
  }
  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>{title}</Card.Title>
      </Card.Header>
      <Card.Body>
        {formData[dataPath].map((item, index) => (
          <div className="row gy-3 mb-2" key={index}>
            <Col xl={3}>
              <SelectionAutoComplete
                options={typeOptions}
                value={item.type}
                helperText={item.typeError}
                onChange={(event) => typeChange(event, index)}
              />
            </Col>
            <Col xl={8}>
              <InputEL placeholder={placeholder} value={item.value} change={(event) => valueChange(event, index)} helperText={item.valueError} name="value"/>
            </Col>
            <Col xl={1}>
              <Button
                variant=""
                type="button"
                className="btn btn-danger btn-sm"
                data-bs-toggle="modal"
                data-bs-target="#modal-new-address"
                onClick={() => removeItem(index)}
                disabled={formData[dataPath]?.length <= 1}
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
            <i className="ri-add-line me-1 align-middle fw-semibold d-inline-block"></i>
            Add New
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
