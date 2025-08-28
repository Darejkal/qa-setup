import React, { useCallback, useEffect, useState } from "react";
import CheckBoxEL from "components/input/CheckBox";
import CustomerService from "services/customerServices";
import { htmlDecode } from "helpers/string";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { InputTab } from "../../constants";
import Form from "react-bootstrap/Form";

const listFieldAsset = [
  { id: "domain", label: "domain" },
  { id: "mac_address", label: "mac_address" },
  { id: "ip_address", label: "ip_address" },
  { id: "asset_id", label: "asset_id" },
  { id: "customer", label: "customer" },
  { id: "machine", label: "machine" },
  { id: "netbios_name", label: "netbios_name" },
  { id: "dns_name", label: "dns_name" },
  { id: "given_name", label: "given_name" },
  { id: "operating_system", label: "operating_system" },
  { id: "category", label: "category" },
  { id: "location", label: "location" },
  { id: "business_owner", label: "business_owner" },
  { id: "business_owner_contact", label: "business_owner_contact" },
  { id: "technical_owner", label: "technical_owner" },
  { id: "technical_owner_contact", label: "technical_owner_contact" },
  { id: "retention", label: "retention" },
];

export default function Asset(props) {
  const { item, setItem } = props;
  const [customerAsset, setCustomerAsset] = useState([]);
  const [customerAssetSelected, setCustomerAssetSelected] = useState("");
  const [customerAssetSelectedArray, setCustomerAssetSelectedArray] = useState([]);

  const [fieldSelected, setFieldSelected] = useState(listFieldAsset[0].id);

  const getAssetData = useCallback(async () => {
    try {
      const response = await CustomerService.getCustomerAsset();
      if (response.data.code === 2000) {
        setCustomerAsset(response.data.data.filter((e) => e.Assets_Customer.length > 0));
      }
    } catch (error) {
      //
    }
  }, []);
  const onChange = (id) => {
    let displayValue = "";
    for (const cu of customerAsset) {
      for (const mc of cu.Assets_Customer) {
        if (parseInt(mc.id, 10) === parseInt(id, 10)) {
          displayValue = mc.given_name;
          break;
        }
      }
    }
    setCustomerAssetSelected(id);
    setItem({
      ...item,
      value: id,
      value_display: htmlDecode(displayValue),
    });
  };

  const onChangeArray = useCallback(
    (networkID, name) => {
      const newValue = item.value;
      const newValueDisplay = Array.isArray(item.value_display) ? item.value_display : [item.value_display];
      const findIndex = newValue.findIndex((i) => i === networkID);

      if (findIndex > -1) {
        newValue.splice(findIndex, 1);
        newValueDisplay.splice(findIndex, 1);
      } else {
        newValue.push(networkID);
        newValueDisplay.push(name);
      }
      const data = customerAsset.map((customer) => {
        return {
          ...customer,
          Assets_Customer: customer.Assets_Customer.map((ip) => {
            return {
              ...ip,
              selected: !!(newValue.length && newValue.includes(ip.id)),
            };
          }),
        };
      });
      setCustomerAssetSelectedArray(data);

      setItem({
        ...item,
        value: newValue,
        value_display: newValueDisplay,
      });
    },
    [customerAsset, item, setItem]
  );

  useEffect(() => {
    getAssetData();
  }, [getAssetData]);

  useEffect(() => {
    if (item.tab === InputTab.Asset) {
      if (Array.isArray(item.value)) {
        const data = customerAsset.map((customer) => {
          return {
            ...customer,
            Assets_Customer: customer.Assets_Customer.map((ip) => {
              return {
                ...ip,
                selected: !!(item.value.length && item.value.includes(ip.id)),
              };
            }),
          };
        });
        setCustomerAssetSelectedArray(data);
      } else {
        setCustomerAssetSelected(item.value);
      }
    }
  }, [customerAsset, item.tab, item.value]);

  useEffect(() => {
    if (item.tab !== InputTab.Asset) {
      return;
    }
    if (item.asset_field === fieldSelected.id) {
      return;
    }
    const field = listFieldAsset.find((i) => i.id === item.asset_field);
    if (field !== undefined) {
      setFieldSelected(field.id);
    }
  }, [item.asset_field]);

  return (
    <div>
      <div style={{ marginBottom: "10px" }}>
        <SelectionAutoComplete
          label="Field"
          widthLabel="auto"
          value={fieldSelected}
          options={listFieldAsset}
          onChange={(value) => {
            setFieldSelected(value.id);
            setItem({ ...item, asset_field: value.label });
          }}
        />
      </div>
      {Array.isArray(item.value) &&
        customerAssetSelectedArray.map((customer) => {
          return (
            <div key={customer.id} className="customer">
              <p className="fw-semibold mb-2" title={customer.name}>
                {customer.name}
              </p>
              {customer.Assets_Customer.map((asset) => {
                return (
                  <div style={{ paddingLeft: "16px" }} key={asset.id}>
                    <CheckBoxEL
                      label={htmlDecode(asset.given_name)}
                      checked={asset.selected}
                      onChange={() => onChangeArray(asset.id, htmlDecode(asset.given_name))}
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
            {customerAsset.map((customer) => {
              if (customer === null) {
                return null;
              }
              return (
                <div key={customer.id} className="customer" style={{ color: "#19233c" }}>
                  <p className="fw-semibold mb-2" title={customer.name}>
                    {customer.name}
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", marginBottom: "10px" }}>
                    {customer.Assets_Customer.map((asset) => {
                      return (
                        <div key={"asset_" + asset.id} className="ps-0" style={{ display: "flex" }}>
                          <Form.Check
                            name="customer_asset"
                            type="radio"
                            checked={asset.id === customerAssetSelected}
                            style={{ paddingRight: "10px" }}
                            onClick={() => onChange(asset.id)}
                          />
                          <p>{htmlDecode(asset.given_name)}</p>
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
