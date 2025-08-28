import * as React from 'react';
import { MENU } from 'configs/menuNavbar';
import Pageheader from "components/pageheader/pageheader";
import { useLocation } from 'react-router-dom';
import { PATH_NAME } from 'configs';
import CustomerServices from 'services/customerServices';
import { getData } from 'helpers/responseServices';
import { Message } from 'components/Dialog/utils';
import { useDispatch } from 'react-redux';
import CustomerProfile from './CustomerProfile';
import { Card, Nav, Tab } from 'react-bootstrap';
import NetworkRange from './NetworkRange';
import MachineParsed from './MachineParsed';
import Asset from './Asset';

export default function Customer() {
  const title = MENU.Management.CustomerDetail;
  const dispatch = useDispatch();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const customerId = searchParams.get('id');
  const [customerValue, setCustomerValue] = React.useState({});
  const fetCustomerById = async () => {
    if (customerId) {
      try {
        const res = await CustomerServices.getCustomer(customerId);
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          setCustomerValue(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) { dispatch(Message.Error.Show()); }
    }
  };
  React.useEffect(() => {
    fetCustomerById();
  }, []);

  return (
    <>
      <Pageheader title={title} backLink={PATH_NAME.MANAGEMENT_CUSTOMER} />
      <CustomerProfile data={customerValue} />
      <Card className="custom-card">
        <Card.Body>
          <Tab.Container id="left-tabs-example" defaultActiveKey="NetworkRange">
            <Nav className="nav nav-pills justify-content-start nav-style-3 mb-3" defaultActiveKey="first">
              <Nav.Item>
                <Nav.Link eventKey="NetworkRange" href="#NetworkRange">Network Range</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="Machine" href="#Machine">Machine</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="Asset" href="#Asset">Asset</Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content id="myTabContent">
              <Tab.Pane role="tabpanel" eventKey="NetworkRange">
                <NetworkRange customer={customerValue} />
              </Tab.Pane>
              <Tab.Pane role="tabpanel" eventKey="Machine">
                <MachineParsed customer={customerValue} />
              </Tab.Pane>
              <Tab.Pane role="tabpanel" eventKey="Asset">
                <Asset customer={customerValue} />
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        </Card.Body>
      </Card>
    </>
  );
}
