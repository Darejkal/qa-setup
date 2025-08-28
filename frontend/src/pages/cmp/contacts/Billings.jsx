import {
  Col,
  Card,
} from "react-bootstrap";
import InputEL from "components/input/Text";

export default function Billings() {
  return (
    <Card className="custom-card">
      <Card.Header className="justify-content-between">
        <Card.Title>Billing preferences</Card.Title>
      </Card.Header>
      <Card.Body>
        <div className="row gy-3">
          <Col xl={12}>
            <InputEL />
          </Col>
        </div>
      </Card.Body>
    </Card>
  );
}
