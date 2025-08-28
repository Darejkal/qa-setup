import * as React from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { MACHINE_COLUMNS } from "./constant";
import { BasicTable } from "components/dataTable/basicTable";
import CustomerService from "services/customerServices";
import EncryptionProfileServices from "services/encryptionProfileServices";
import MachineParsedServices from "services/machineParsedServices";
import { convertTimestampToReadable } from "helpers/timeConvert";
import dayjs from "dayjs";
const Machine = () => {
  const [listCustomer, setListCustomer] = React.useState([]);
  const [listEncryptionProfile, setListEncryptionProfile] = React.useState([]);
  const [listMachine, setListMachine] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [selectedCustomer, setSelectedCustomer] = React.useState(null);

  const getMachinesByCustomerId = async () => {
    if (selectedCustomer === null) {
      return;
    }
    setIsLoading(true);
    try {
      const res = await MachineParsedServices.fetchMachinesByCustomerId(selectedCustomer.value);
      if (res.data.code === 2000) {
        const machines = res.data.data;
        setListMachine(
          machines?.Machine_Customer.map((item) => {
            const index = listEncryptionProfile.findIndex((EProfile) => EProfile.id === item.encryption_profile_id);
            return {
              ...item,
              encryption_profile_name: listEncryptionProfile[index]?.name,
              id: checkInvalid(item),
              last_seen: item.last_seen ? convertTimestampToReadable(item.last_seen) : "",
            };
          })
        );
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  const checkInvalid = (item) => {
    const ls = item?.last_seen;
    const now = dayjs().valueOf();
    let status = "Inactive";
    let timeRange = 259200000;
    if (!timeRange) {
      timeRange = 259200000; // 72h => change
    } else {
      timeRange = parseInt(timeRange, 10);
    }

    if (now - ls <= timeRange) {
      status = "Active";
    }
    return <>{status}</>;
  };
  React.useEffect(() => {
    if (selectedCustomer?.value) {
      getMachinesByCustomerId();
    }
  }, [selectedCustomer]);
  React.useEffect(() => {
    if (listCustomer.length === 0 || listEncryptionProfile.length === 0) {
      return;
    }
    setSelectedCustomer(listCustomer[0]); // Set selectedCustomer on initial load
  }, [listEncryptionProfile, listCustomer]);
  const getListCustomer = async () => {
    try {
      const response = await CustomerService.fetchAll({
        page: 1,
        size: 100000,
      });
      if (response.data.code === 2000) {
        const listC = response.data.data.map((c) => {
          return { value: c.id, label: c.name };
        });
        setListCustomer(listC);
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };
  const fetchListEncryptionProfile = async () => {
    try {
      const response = await EncryptionProfileServices.fetchAll({
        page: 1,
        size: 10000,
      });
      if (response.data.code === 2000) {
        const data = response.data.data;
        setListEncryptionProfile(
          data.map((item) => ({
            id: item.id,
            label: item.name,
            name: item.name,
            value: item.id,
          }))
        );
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };
  React.useEffect(() => {
    getListCustomer();
    fetchListEncryptionProfile();
  }, []);
  const handleSelectedOption = (selectedOption) => {
    setSelectedCustomer(selectedOption);
  };

  return (
    <React.Fragment>
      <Pageheader title="Machine" heading="Monitoring" active="Machine" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <BasicTable
                isLoading={isLoading}
                columns={MACHINE_COLUMNS}
                data={listMachine}
                filterOption={{
                  title: "Customer",
                  selectOption: listCustomer,
                  onSelect: handleSelectedOption,
                  selected: listCustomer[0],
                  placeholder: "Select Customer...",
                }}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Machine;
