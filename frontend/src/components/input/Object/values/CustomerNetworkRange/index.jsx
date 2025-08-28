import React, { useCallback, useEffect, useState } from "react";
import CheckdivEL from "components/input/CheckBox";
import CustomerService from "services/customerServices";
import { htmlDecode } from "helpers/string";
import Form from "react-bootstrap/Form";

export default function ObjectCustomerNetworkRange(props) {
  const { item, setItem } = props;
  const [customerNWR, setCustomerNWR] = useState([]);
  const [customerNWRSelected, setCustomerNWRSelected] = useState("");
  const [customerNWRSelectedArray, setCustomerNWRSelectedArray] = useState([]);

  const getCustomerNWRData = useCallback(async () => {
    try {
      const response = await CustomerService.getCustomerNetwork();
      if (response.data.code === 2000) {
        setCustomerNWR(response.data.data.filter((e) => e.NetworkIP_Customer.length > 0));
      }
    } catch (error) {
      //
    }
  }, []);
  const onChange = (id) => {
    let displayValue = "";
    for (const cu of customerNWR) {
      for (const mc of cu.NetworkIP_Customer) {
        if (parseInt(mc.id, 10) === parseInt(id, 10)) {
          displayValue = mc.name;
          break;
        }
      }
    }
    setCustomerNWRSelected(id);
    setItem({
      ...item,
      value: id,
      value_display: htmlDecode(displayValue),
    });
  };

  const onChangeArray = useCallback(
    (networkID, name) => {
      const newValue = item.value;
      const newValueDisplay = item.value_display;
      const findIndex = newValue.findIndex((i) => i === networkID);
      if (findIndex > -1) {
        newValue.splice(findIndex, 1);
        newValueDisplay.splice(findIndex, 1);
      } else {
        newValue.push(networkID);
        newValueDisplay.push(name);
      }
      const data = customerNWR.map((customer) => {
        return {
          ...customer,
          NetworkIP_Customer: customer.NetworkIP_Customer.map((ip) => {
            return {
              ...ip,
              selected: !!(newValue.length && newValue.includes(ip.id)),
            };
          }),
        };
      });
      setCustomerNWRSelectedArray(data);

      setItem({
        ...item,
        value: newValue,
        value_display: newValueDisplay,
      });
    },
    [customerNWR, item, setItem]
  );

  useEffect(() => {
    getCustomerNWRData();
  }, [getCustomerNWRData]);

  useEffect(() => {
    if (item.tab === "network_range") {
      if (Array.isArray(item.value)) {
        const data = customerNWR.map((customer) => {
          return {
            ...customer,
            NetworkIP_Customer: customer.NetworkIP_Customer.map((ip) => {
              return {
                ...ip,
                selected: !!(item.value.length && item.value.includes(ip.id)),
              };
            }),
          };
        });
        setCustomerNWRSelectedArray(data);
      } else {
        setCustomerNWRSelected(item.value);
      }
    }
  }, [customerNWR, item.tab, item.value]);

  return (
    <div>
      {Array.isArray(item.value) &&
        customerNWRSelectedArray.map((customer) => {
          return (
            <div key={customer.id} className="customer">
              <p className="fw-semibold mb-2" title={customer.name}>{customer.name}</p>
              {customer.NetworkIP_Customer.map((network) => {
                return (
                  <div style={{ paddingLeft: "16px" }} key={network.id}>
                    <CheckdivEL
                      label={htmlDecode(network.name)}
                      checked={network.selected}
                      onChange={() => onChangeArray(network.id, htmlDecode(network.name))}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}

      {!Array.isArray(item.value) && (
        <div style={{ width: "100%" }}>
          <Form>
            {customerNWR.map((customer) => {
              if (customer === null) {
                return null;
              }
              return (
                <div key={customer.id} className="customer">
                  <p className="fw-semibold mb-2" title={customer.name}>{customer.name}</p>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {customer.NetworkIP_Customer.map((network) => {
                      return (
                        <div key={"customer_network_" + network.id} className="ps-0" style={{ display: "flex" }}>
                          <Form.Check
                            name="customer_machine"
                            type="radio"
                            checked={network.id === customerNWRSelected}
                            style={{ paddingRight: "10px" }}
                            onClick={() => onChange(network.id)}
                          />
                          <p>{htmlDecode(network.name)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </Form>
        </div>
      )}
    </div>
  );
}
