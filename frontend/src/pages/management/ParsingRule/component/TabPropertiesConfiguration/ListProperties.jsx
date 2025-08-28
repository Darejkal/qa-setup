import * as React from "react";
import _ from "lodash";
import PropertyItem from "./PropertyItem";
import { Accordion, Row } from "react-bootstrap";
import "./styles.scss";

function isDisplay(filter, property) {
  if (property.expression_type === 8) {
    return false;
  }
  if (!filter || filter === "") {
    return true;
  }
  if (!property.name) {
    return false;
  }
  const filterLowCase = filter.toLocaleLowerCase().replace(/\s/g, "");
  const nameLowCase = property.name.toLocaleLowerCase().replace(/\s/g, "");

  return nameLowCase.includes(filterLowCase);
}

export default function AccordionExpress({ properties, filter }) {
  const [listEditName, setListEditName] = React.useState([]);
  if (!listEditName) {
    setListEditName([]);
  }
  const isEdit = (name) => {
    if (!listEditName) {
      return false;
    }
    return listEditName.includes(name);
  };
  const setEdit = (is, name) => {
    const index = listEditName.indexOf(name);
    const listEditNameClone = _.clone(listEditName);
    if (is && index === -1) {
      listEditNameClone.push(name);
    }
    if (!is && index !== -1) {
      listEditNameClone.splice(index, 1);
    }
    setListEditName(listEditNameClone);
  };

  return (
    <Row>
      <Accordion>
        {properties.map(
          (property, i) =>
            isDisplay(filter, property) && (
              <Accordion.Item key={`${property.name}_${property.id}`} eventKey={`${property.name}_${property.id}`}>
                <Accordion.Header className="custom-accordion">{property.name ?? ""}</Accordion.Header>
                <Accordion.Body>
                  <PropertyItem property={property} index={i} isEdit={isEdit(property.name)} setEdit={setEdit} />
                </Accordion.Body>
              </Accordion.Item>
            )
        )}
      </Accordion>
    </Row>
  );
}
