import React, { useCallback, useEffect, useState } from "react";
import CustomerGroupService from "services/customerGroupServices";
import Form from "react-bootstrap/Form";
import CheckBoxEL from "components/input/CheckBox";

export default function ObjectCustomerGroup(props) {
  const { item, setItem } = props;
  const [customerGroup, setCustomerGroup] = useState([]);
  const [customerGroupSelected, setCustomerGroupSelected] = useState("");
  const [customerGroupSelectedArray, setCustomerGroupSelectedArray] = useState([]);

  const getCustomerGroupData = useCallback(async () => {
    try {
      const response = await CustomerGroupService.fetchAll({ page: 1, size: 100000 });
      if (response.data.code === 2000) {
        setCustomerGroup(response.data.data.filter((e) => e.customer.length > 0));
      }
    } catch (error) {
      //
    }
  }, []);
  const onChange = (groupId) => {
    setCustomerGroupSelected(groupId);
    const group = customerGroup.find((c) => parseInt(c.id, 10) === parseInt(groupId, 10));
    setItem({
      ...item,
      value: groupId,
      value_display: group.name,
    });
  };

  const onChangeArray = useCallback(
    (customerGroupID) => {
      const newValue = item.value;
      const findIndex = newValue.findIndex((i) => i === customerGroupID);
      if (findIndex > -1) {
        newValue.splice(findIndex, 1);
      } else {
        newValue.push(customerGroupID);
      }

      const data = customerGroup.map((customerGroup) => {
        return {
          ...customerGroup,
          selected: !!(newValue.length && newValue.includes(customerGroup.id)),
        };
      });
      setCustomerGroupSelectedArray(data);

      const listG = customerGroup.filter((c) => newValue.includes(c.id));
      const listGName = listG.map((c) => c.name);
      setItem({
        ...item,
        value: newValue,
        value_display: listGName,
      });
    },
    [customerGroup, item, setItem]
  );

  useEffect(() => {
    getCustomerGroupData();
  }, []);

  useEffect(() => {
    if (item.tab === "customer_group") {
      if (Array.isArray(item.value)) {
        const data = customerGroup.map((customerGroup) => {
          return {
            ...customerGroup,
            selected: !!(item.value.length && item.value.includes(customerGroup.id)),
          };
        });
        setCustomerGroupSelectedArray(data);
      } else {
        setCustomerGroupSelected(item.value);
      }
    }
  }, [customerGroup, item.tab, item.value]);
  const getLabel = (name, length) => {
    return (
      <>
        {name} <span className="user-count">({length} User(s))</span>
      </>
    );
  };
  return (
    <div>
      {Array.isArray(item.value) &&
        customerGroupSelectedArray.map((customerGroup) => {
          return (
            <div key={customerGroup.id}>
              <CheckBoxEL label={customerGroup.name} checked={customerGroup.selected} onChange={() => onChangeArray(customerGroup.id)} />
              <p className="user-count" style={{ color: "#19233c" }}>
                {customerGroup.customer.length} User(s)
              </p>
            </div>
          );
        })}

      {!Array.isArray(item.value) && (
        <Form>
          {customerGroup.map((c) => {
            if (!c) {
              return null;
            }
            return (
              <div className="ps-0" style={{ display: "flex" }}>
                <Form.Check
                  name="customer_group"
                  type="radio"
                  checked={c.id === customerGroupSelected}
                  style={{ paddingRight: "10px" }}
                  onClick={() => onChange(c.id)}
                />
                <p>{getLabel(c.name, c.customer?.length)}</p>
              </div>
            );
          })}
        </Form>
      )}
    </div>
  );
}
