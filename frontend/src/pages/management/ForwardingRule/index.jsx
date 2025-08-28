import React, { useCallback, useEffect, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import AuditService from "services/auditServices";
import { MENU } from "configs/menuNavbar";
import { useDispatch } from "react-redux";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { COLUMNS } from "./constant";
import DialogForwardingRule from "./Dialog";
import ForwardingDestinationServices from "services/forwardingDestinationServices";
import { getMapData, getValue } from "./utils";
import forwardingRuleServices from "services/forwardingRuleServices";
import { ActionType } from "components/Dialog/constant";
import ActionColumn from "components/actionColumn/actionColumn";
import "./style.scss";

const ForwardingRule = () => {
  const title = MENU.Settings.ForwardingRule;
  const dispatch = useDispatch();
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [listForward, setListForward] = useState([]);
  const [destinationMap, setDestinationMap] = useState({});
  const [columns, setColumns] = useState([]);
  const [type, setType] = useState("");

  const MapForwardingDestination = (data) => ({
    ...data,
    destination:
      getValue(destinationMap, data.destination_id) || data.destination_id,
  });

  const runUpdateColumns = () => {
    const updateColumns = [...COLUMNS];

    updateColumns.push({
      field: "action",
      headerName: "Action",
      width: 120,
      headerAlign: "center",
      align: "center",
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
          <div className="d-flex justify-content-around">
            <ActionColumn
              type={ActionType.Edit}
              action={() => {
                setType(ActionType.Edit);
                openPopupEdit(row.original);
              }}
            />
            <ActionColumn
              type={ActionType.Delete}
              action={() => confirmDelete(row.original.id, row.original.name)}
              useAutoDialog
              confirmText={`Do you want to delete this ${title}?`}
            />
          </div>
        );
      },
    });
    setColumns(updateColumns);
  };

  const fetchListDestination = useCallback(async () => {
    try {
      const response = await ForwardingDestinationServices.fetchAll();
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        setDestinationMap(getMapData(data.items));
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }, [dispatch]);

  const fetchList = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await forwardingRuleServices.fetchAll();
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        setListForward(data.items);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchListDestination();
    fetchList();
    runUpdateColumns();
  }, [refresh]);

  useEffect(() => runUpdateColumns(), [destinationMap]);

  const confirmDelete = async (deleteId, name) => {
    const res = await forwardingRuleServices.deleteById(deleteId);
    const { isSuccess, errorMessage } = getData(res);
    try {
      if (isSuccess) {
        dispatch(Message.Success.Delete(title));
        setRefresh(!refresh);
        AuditService.addADeletionAudit({
          objectId: deleteId,
          objectName: name,
          objectType: "Forwarding Rule",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const [showPopupEdit, setShowPopupEdit] = useState(false);
  const [dataEdit, setDataEdit] = useState({
    id: 0,
    name: "",
    destination_id: 0,
    filter_rule: [],
  });
  const openPopupEdit = (params) => {
    setDataEdit(params);
    setShowPopupEdit(true);
  };
  const openPopupAdd = () => {
    setDataEdit({
      id: 0,
      name: "",
      destination_id: 0,
      filter_rule: [],
    });
    setShowPopupEdit(true);
    setType(ActionType.Create);
  };

  return (
    <React.Fragment>
      <Pageheader title={title} heading="Monitoring" active="Audit" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <BasicTable
                isLoading={isLoading}
                columns={columns}
                data={listForward.map(MapForwardingDestination)}
                addAction={openPopupAdd}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogForwardingRule
        title={title}
        data={dataEdit}
        destinationMap={destinationMap}
        type={type}
        openDialog={showPopupEdit}
        onOk={() => {
          setShowPopupEdit(false);
          setRefresh(!refresh);
        }}
        onCancel={() => {
          setShowPopupEdit(false);
        }}
      />
    </React.Fragment>
  );
};

export default ForwardingRule;
