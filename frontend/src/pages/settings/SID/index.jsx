import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import MachineParsedServices from "services/machineParsedServices";
import { getData } from "helpers/responseServices";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { Message } from "components/Dialog/utils";
import { useDispatch } from "react-redux";
import { MENU } from "configs/menuNavbar";

export default function MachineTypeConfig() {
  const title = MENU.Settings.SIDList;
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const columns = useMemo(() => {
    return [
      {
        field: "sid",
        headerName: "SID",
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
        field: "category",
        headerName: "Category",
        headerAlign: "left",
        align: "left",
        minWidth: 250,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
      },
    ];
  }, []);
  const [listMachineTypeConfig, setListMachineTypeConfig] = useState([]);

  const getMachineTypes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await MachineParsedServices.fetchAllSidList();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListMachineTypeConfig(
          data.map((item) => ({
            ...item,
            id: item.sid,
          }))
        );
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getMachineTypes();
  }, [getMachineTypes]);

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listMachineTypeConfig} isLoading={isLoading} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
