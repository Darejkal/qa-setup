import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import ForwardingDestinationService from "services/forwardingDestinationServices";
import AuditService from "services/auditServices";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import { htmlDecode } from "helpers/string";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import Dialog from "./Dialog";

export default function ForwardingDestinationManagement() {
  const title = MENU.Management.ForwardingDestination;
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [forwardingDestination, setForwardingDestination] = useState({});
  const [type, setType] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const columns = useMemo(() => {
    return [
      {
        field: "id",
        headerName: "ID",
        headerAlign: "left",
        align: "left",
        width: 100,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "name",
        headerName: "Name",
        headerAlign: "left",
        align: "left",
        minWidth: 250,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "data_format",
        headerName: "Format",
        headerAlign: "left",
        align: "left",
        minWidth: 100,
        flex: 2,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "destination_address",
        headerName: "Address",
        headerAlign: "left",
        align: "left",
        minWidth: 100,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "destination_port",
        headerName: "Port",
        headerAlign: "left",
        align: "left",
        minWidth: 100,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
      {
        field: "protocol",
        headerName: "Protocol",
        headerAlign: "left",
        align: "left",
        minWidth: 100,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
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
            <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
              <ActionColumn
                type={ActionType.Details}
                action={() => {
                  setForwardingDestination(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setForwardingDestination(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.name)}
                useAutoDialog
                confirmText={`Do you want to delete this ${title}?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const [listForwardingDestinationManagement, setListForwardingDestinationManagement] = useState([]);

  const addAction = useCallback(() => {
    setForwardingDestination({
      id: "",
      name: "",
      destination_address: "",
      destination_port: "",
      protocol: "SYSLOG_TCP",
      data_format: "Predefined Format (JSON)",
      iso_date_format: "yyyy-MM-dd HH:mm:ss",
      selected_properties: [],
    });
    setType(ActionType.Create);
    setOpenDialog(true);
  }, []);

  const getForwardingDestinations = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await ForwardingDestinationService.fetchAll();
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        const items = data.items.map((i) => {
          const selected_properties = [];

          if (i.config.selected_properties) {
            for (const element of Object.keys(i.config.selected_properties)) {
              selected_properties.push(element);
            }
          }
          return {
            ...i.config,
            id: i.id,
            name: htmlDecode(i.name),
            destination_address: htmlDecode(i.config.destination_address),
            iso_date_format: htmlDecode(i.config.iso_date_format),
            selected_properties,
          };
        });
        setListForwardingDestinationManagement(items);
        setIsLoading(false);
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }, []);

  useEffect(() => {
    getForwardingDestinations();
  }, [getForwardingDestinations]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await ForwardingDestinationService.deleteForwardingDestination(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getForwardingDestinations();
        dispatch(Message.Success.Delete(title));

        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Forwarding Destination",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listForwardingDestinationManagement} isLoading={isLoading} addAction={() => addAction()} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Dialog
        title={title}
        forwardingDestination={forwardingDestination}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getForwardingDestinations();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
