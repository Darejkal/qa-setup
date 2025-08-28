import * as React from "react";
import { useNavigate } from "react-router-dom";
import { PATH_NAME } from "configs";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { COLUMNS } from "./constant";
import { BasicTable } from "components/dataTable/basicTable";
import IncidentService from "services/incidentService";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant.jsx";
import { statusToString } from "./helpers";
import { formatDate } from "helpers/timeConvert";
import { FORMAT_TIME } from "configs";

const Incident = () => {
  const navigate = useNavigate();
  const [listIncidentManagement, setListIncidentManagement] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const fetchList = async () => {
    setIsLoading(true);
    try {
      const payload = { page: 1, size: 200000, isASC: true };
      const res = await IncidentService.fetchAllOrder({ params: payload });
      if (res.data.code === 2000) {
        const result = res.data.data.items.map((item) => {
          return {
            ...item,
            status: statusToString(item.status),
            start: formatDate(item.start, FORMAT_TIME),
          };
        });
        result.sort((a, b) => new Date(b.start) - new Date(a.start));
        setListIncidentManagement(result);
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  React.useEffect(() => {
    fetchList();
  }, []);
  const columns = [...COLUMNS];
  columns.push({
    field: "action",
    headerName: "Action",
    width: 120,
    headerAlign: "center",
    align: "center",
    disableColumnMenu: true,
    sortable: false,
    Cell: ({ row }) => (
      <div className="d-flex justify-content-around">
        <ActionColumn type={ActionType.Details} action={() => handleDetail(row)} />
      </div>
    ),
  });
  const handleDetail = (row) => {
    navigate(`${PATH_NAME.INVESTIGATE_DETAIL}?id=${row.original.id}`);
  };

  return (
    <React.Fragment>
      <Pageheader title="Incident" heading="Monitoring" active="Incident" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listIncidentManagement} isLoading={isLoading} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Incident;
