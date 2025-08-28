import React, { useCallback, useEffect, useState } from "react";
import CustomerService from "services/customerServices";
// import { FormControl, FormControlLabel, Radio, RadioGroup } from "@mui/material";
import Form from "react-bootstrap/Form";
import CheckBoxEL from "components/input/CheckBox";
// import { StyledComponent } from "./styles";

export default function ObjectCustomer(props) {
  const { item, setItem } = props;
  const [customer, setCustomer] = useState([]);
  const [customerSelected, setCustomerSelected] = useState("");
  const [customerSelectedArray, setCustomerSelectedArray] = useState([]);

  const getCustomerData = useCallback(async () => {
    try {
      const response = await CustomerService.fetchAll({ page: 1, size: 100000 });
      if (response.data.code === 2000) {
        setCustomer(response.data.data);
      }
    } catch (error) {
      //
    }
  }, []);

  const onChange = (customerId) => {
    setCustomerSelected(customerId);
    const cm = customer.find((c) => parseInt(c.id, 10) === parseInt(customerId, 10));
    setItem({
      ...item,
      value: customerId,
      value_display: cm.name,
    });
  };

  const onChangeArray = useCallback(
    (customerID) => {
      const newValue = item.value;
      const findIndex = newValue.findIndex((i) => i === customerID);
      if (findIndex > -1) {
        newValue.splice(findIndex, 1);
      } else {
        newValue.push(customerID);
      }

      const data = customer.map((customer) => {
        return {
          ...customer,
          selected: !!(newValue.length && newValue.includes(customer.id)),
        };
      });
      setCustomerSelectedArray(data);

      const listC = customer.filter((c) => newValue.includes(c.id));
      const listCName = listC.map((c) => c.name);
      setItem({
        ...item,
        value: newValue,
        value_display: listCName,
      });
    },
    [customer, item, setItem]
  );

  useEffect(() => {
    getCustomerData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (item.tab === "customer") {
      if (Array.isArray(item.value)) {
        const data = customer.map((customer) => {
          return {
            ...customer,
            selected: !!(item.value.length && item.value.includes(customer.id)),
          };
        });
        setCustomerSelectedArray(data);
      } else {
        setCustomerSelected(item.value);
      }
    }
  }, [customer, item.tab, item.value]);

  return (
    <div>
      {Array.isArray(item.value) &&
        customerSelectedArray.map((customer) => {
          return <CheckBoxEL key={customer.id} label={customer.name} checked={customer.selected} onChange={() => onChangeArray(customer.id)} />;
        })}

      {!Array.isArray(item.value) && (
        <div style={{ width: "100%" }}>
          <Form>
            {customer.map((customer) => {
              return (
                <div className="ps-0" style={{ display: "flex" }}>
                  <Form.Check
                    name="customer"
                    type="radio"
                    checked={customer.id === customerSelected}
                    style={{ paddingRight: "10px" }}
                    onClick={() => onChange(customer.id)}
                  />
                  <p>{customer.name}</p>
                </div>
              );
            })}
          </Form>
        </div>
      )}
    </div>
  );
}
