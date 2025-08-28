import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import { PATH_NAME } from "configs";
import ParserEditorService from "services/parserEditorService";
import AuditService from "services/auditServices";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import Pageheader from "components/pageheader/pageheader";
import { MENU } from "configs/menuNavbar";
import CreateLogSourceType from "./component/dialog/CreateLogSourceType";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import useColumn from "./useColumn";

export default function ParsingRule() {
  const dispatch = useDispatch();
  const title = MENU.Management.LogParsingRule;
  const navigate = useNavigate();

  const [listLogSourceType, setListLogSourceType] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isOpenCreateDialog, setIsOpenCreateDialog] = React.useState(false);
  const [refresh, setRefresh] = React.useState(false);

  const onDetail = (item) => {
    gotoDetailPage(item.id);
  };
  const onDelete = (item) => {
    confirmDelete(item.id, item.name);
  };
  const columns = useColumn(onDetail, onDelete);

  React.useEffect(() => {
    fetchData();
  }, [refresh]);

  const gotoDetailPage = (id) => {
    navigate(`${PATH_NAME.MANAGEMENT_PARSING_RULE_EDIT}?id=${id}`);
  };

  const confirmDelete = async (id, name) => {
    try {
      const res = await ParserEditorService.logSourceType.deleteLog(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        setRefresh(!refresh);
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: "Log Parsing Rule",
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await ParserEditorService.logSourceType.fetchAll();
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        setListLogSourceType(res.data.data);
        setIsLoading(false);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <React.Fragment>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable columns={columns} data={listLogSourceType} isLoading={isLoading} addAction={() => setIsOpenCreateDialog(true)} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <CreateLogSourceType
        isShow={isOpenCreateDialog}
        handleCloseDialog={() => setIsOpenCreateDialog(false)}
        handleRefresh={() => setRefresh(!refresh)}
      />
    </React.Fragment>
  );
}
