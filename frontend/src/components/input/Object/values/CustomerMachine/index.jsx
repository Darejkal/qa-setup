import React, { useCallback, useEffect, useState } from "react";
import CheckBoxEL from "components/input/CheckBox";
import CustomerService from "services/customerServices";
import Form from "react-bootstrap/Form";

export default function ObjectCustomerMachine(props) {
  const { item, setItem } = props;
  const [customerMC, setCustomerMC] = useState([]);
  const [customerMCSelected, setCustomerMCSelected] = useState("");
  const [customerMCSelectedArray, setCustomerMCSelectedArray] = useState([]);

  const getCustomerMCData = useCallback(async () => {
    try {
      const response = await CustomerService.getCustomerMachine();
      if (response.data.code === 2000) {
        setCustomerMC(response.data.data.filter((e) => e.Machine_Customer.length > 0));
      }
    } catch (error) {
      //
    }
  }, []);
  const onChange = (id) => {
    setCustomerMCSelected(id);
    let machineName = "";
    for (const cu of customerMC) {
      for (const mc of cu.Machine_Customer) {
        if (parseInt(mc.id, 10) === parseInt(id, 10)) {
          machineName = mc.machine_name;
          break;
        }
      }
    }
    setItem({
      ...item,
      value: id,
      value_display: machineName,
    });
  };

  const onChangeArray = useCallback(
    (machineID, machineName) => {
      const newValue = item.value;
      const newValueDisplay = item.value_display;
      const findIndex = newValue.findIndex((i) => i === machineID);
      if (findIndex > -1) {
        newValue.splice(findIndex, 1);
        newValueDisplay.splice(findIndex, 1);
      } else {
        newValue.push(machineID);
        newValueDisplay.push(machineName);
      }

      const data = customerMC.map((customerMC) => {
        return {
          ...customerMC,
          Machine_Customer: customerMC.Machine_Customer.map((ip) => {
            return {
              ...ip,
              selected: !!(newValue.length && newValue.includes(ip.id)),
            };
          }),
        };
      });
      setCustomerMCSelectedArray(data);

      setItem({
        ...item,
        value: newValue,
        value_display: newValueDisplay,
      });
    },
    [customerMC, item, setItem]
  );

  useEffect(() => {
    getCustomerMCData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (item.tab === "customer_machine") {
      if (Array.isArray(item.value)) {
        const data = customerMC.map((customerMC) => {
          return {
            ...customerMC,
            Machine_Customer: customerMC.Machine_Customer.map((ip) => {
              return {
                ...ip,
                selected: !!(item.value.length && item.value.includes(ip.id)),
              };
            }),
          };
        });
        setCustomerMCSelectedArray(data);
      } else {
        setCustomerMCSelected(item.value);
      }
    }
  }, [customerMC, item.tab, item.value]);

  return (
    <div>
      {Array.isArray(item.value) &&
        customerMCSelectedArray.map((customer) => {
          return (
            <div key={customer.id} style={{ paddingBottom: "10px" }}>
              <p className="fw-semibold mb-2" title={customer.name}>{customer.name}</p>
              {customer.Machine_Customer.map((machine) => {
                return (
                  <div style={{ paddingLeft: "15px" }} key={machine.id}>
                    <CheckBoxEL
                      label={machine.machine_name}
                      checked={machine.selected}
                      onChange={() => onChangeArray(machine.id, machine.machine_name)}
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
            {customerMC.map((customer) => {
              if (customer === null) {
                return null;
              }
              return (
                <div key={"customer_" + customer.id}>
                  <p className="fw-semibold mb-2" title={customer.name}>{customer.name}</p>
                  <div style={{ display: "flex", flexDirection: "column", paddingLeft: "15px" }}>
                    {customer?.Machine_Customer.map((machine) => {
                      return (
                        <div key={"machine_" + machine.id} className="ps-0" style={{ display: "flex" }}>
                          <Form.Check
                            name="customer_machine"
                            type="radio"
                            checked={machine.id === customerMCSelected}
                            style={{ paddingRight: "10px" }}
                            onClick={() => onChange(machine.id)}
                          />
                          <p>{machine.machine_name}</p>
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
