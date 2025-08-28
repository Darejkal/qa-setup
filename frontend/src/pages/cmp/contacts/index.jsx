import React, { useEffect, useMemo, useState } from "react";
import { Card, Col, Row, Tab, Nav } from "react-bootstrap";
import PageHeader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import ContactDialog from "./Dialog";
import { CONTACT_COLUMN } from "./constant";
import ContactService from "services/contactService";

export default function Contact() {
  const dispatch = useDispatch();
  const [type, setType] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [contact, setContact] = useState(null);
  const [contactType, setContactType] = useState("person");
  const columns = useMemo(() => {
    return [
      ...CONTACT_COLUMN,
      {
        field: "action",
        headerName: "Action",
        width: 120,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div
              style={{ display: "flex", gap: "8px", justifyContent: "center" }}
            >
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setContact(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() =>
                  handleConfirmDelete(row.original.contactId)
                }
                useAutoDialog
                confirmText={`Do you want to delete this User?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const [listPersonContact, setListPersonContact] = useState([]);
  const [listCompanyContact, setListCompanyContact] = useState([]);

  const getPrimaryValue = (strObj) => {
    try {
      const json = JSON.parse(strObj);
      return json[0].value;
    } catch(err) {
      return "";
    }
  } 

  const getContacts = () => {
    const getPersonContact = ContactService.fetchAll('person');
    const getCompanyContact = ContactService.fetchAll('company');
    Promise.all([getPersonContact, getCompanyContact]).then((res) => {
      const [getPeople, getCompanies] = res;
      const listPeople = getPeople.data?.map((p) => ({
        ...p,
        primaryPhone: getPrimaryValue(p.phones),
        primaryEmail: getPrimaryValue(p.emailaddresses),
        primaryWebsite: getPrimaryValue(p.websites),
      }));
      const listCompany = getCompanies.data?.map((c) => ({
        ...c,
        primaryPhone: getPrimaryValue(c.phones),
        primaryEmail: getPrimaryValue(c.emailaddresses),
        primaryWebsite: getPrimaryValue(c.websites),
      }))
      setListPersonContact(listPeople);
      setListCompanyContact(listCompany);
    }).catch((err) => {
      dispatch(Message.Error.Show(err.message));
    });
  }

  useEffect(() => {
    getContacts();
  }, []);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await ContactService.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getContacts();
        dispatch(Message.Success.Delete("Remove success"));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    }
  };
  const handleAdd = () => {
    setContact(null);
    setType(ActionType.Create);
    setOpenDialog(true);
  };
  const tabChange = (event) => {
    setContactType(event);
  }
  const settingAction = [
    { action: handleAdd, buttonTitle: "Add Field", variant: "primary" },
  ];


  return (
    <>
      <PageHeader title="Contact Management" />
      <Row>
        <Col xl={12}>
          <Tab.Container id="left-tabs-example" defaultActiveKey="person" onSelect={tabChange}>
            <Nav
              className="nav nav-pills justify-content-start nav-style-3 mb-3"
              defaultActiveKey="first"
            >
              <Nav.Item>
                <Nav.Link eventKey="person" href="#NetworkRange">
                  People
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="company" href="#Machine">
                  Company
                </Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content id="myTabContent">
              <Tab.Pane role="tabpanel" eventKey="person">
                <Card className="custom-card">
                  <Card.Body>
                    <div className="table-responsive">
                      <BasicTable
                        columns={columns}
                        data={listPersonContact}
                        isLoading={isLoading}
                        actions={settingAction}
                      />
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              <Tab.Pane role="tabpanel" eventKey="company">
                <Card className="custom-card">
                  <Card.Body>
                    <div className="table-responsive">
                      <BasicTable
                        columns={columns}
                        data={listCompanyContact}
                        isLoading={isLoading}
                        addAction={handleAdd}
                      />
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        </Col>
      </Row>
      <ContactDialog
        title="Contact"
        type={type}
        openDialog={openDialog}
        contact={contact}
        onOk={() => {
          getContacts();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
        contactType={contactType}
      />
    </>
  );
}
