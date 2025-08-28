import InputMultiple from "components/input/InputMultiple";
import { ActionType } from "components/Dialog/constant";
import {
  Col,
  Card,
} from "react-bootstrap";

export default function Tags(props) {
  const { formData, setFormData } = props;
  const onchange = (event) => {
    setFormData({
      ...formData,
      tags: event,
    });
  };

  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>Tags</Card.Title>
      </Card.Header>
      <Card.Body>
        <div className="row gy-3">
          <Col xl={12}>
            <InputMultiple
              change={onchange}
              type={ActionType.Edit}
              value={formData.tags}
              label="Add Tags"
              rounded
            />
          </Col>
        </div>
      </Card.Body>
    </Card>
  );
}
