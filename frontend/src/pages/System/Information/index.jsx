import * as React from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
// import { Grid } from '@mui/material';
import { PATH_NAME, USER_ROLE } from "configs";
// import { IServerStateV1 } from 'stores/models/IServerState';
import sysInfoServices from "services/sysInfoServices";
// import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import { MENU } from "configs/menuNavbar";
// import DialogCustom from 'components/Dialog/Dialog';
import { SYS_COLUMNS } from "./component/constant";
import OperatingEdit from "./Dialog";
import { ProgressStatusMap } from "./utils";

const CHECK_STATUS_TIME = 30000;

export default function SystemInformation() {
  const title = MENU.System.SystemInformation;
  // const { t } = useTranslation('t');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const [type, setType] = React.useState(ActionType.Create);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR].includes(role);
  }, [role]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [listSystemInformation, setListSystemInformation] = React.useState([]);
  const [serverData, setServerData] = React.useState();
  const [isOpenEditServer, setIsOpenEditServer] = React.useState(false);
  const [isOpenAddServer, setIsOpenAddServer] = React.useState(false);
  const [showPopupCheckActionBeforeAdd, setShowPopupCheckActionBeforeAdd] = React.useState(false);
  const handleOpenEditDialogForm = (params) => {
    setIsOpenEditServer(true);
    setServerData(params);
  };

  setInterval(
    (systemInfos) => {
      if (systemInfos && systemInfos.length > 0) {
        const listWaitConnect = systemInfos.filter((server) => server?.state === 1);
        listWaitConnect.forEach(async (server) => {
          const result = await sysInfoServices.sysInfo.state({ id: server.id });
          if (result?.data) fetchListServer();
        });
      }
    },
    CHECK_STATUS_TIME,
    listSystemInformation
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const gotoDetailPage = (params) => {
    navigate(`${PATH_NAME.MANAGEMENT_INFORMATION_DETAIL}?id=${params.id}`);
  };
  const fetchListServer = async () => {
    setIsLoading(true);
    const payload = { key: "" };
    try {
      const response = await sysInfoServices.sysInfo.fetchAll({ params: payload });
      const { isSuccess, data, errorMessage } = getData(response);
      if (isSuccess) {
        setListSystemInformation(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  const [columns, setColumns] = React.useState([]);
  React.useEffect(() => {
    const updateColumns = [...SYS_COLUMNS];

    updateColumns.push({
      field: "action",
      headerName: "Action",
      minWidth: 120,
      headerAlign: "left",
      align: "left",
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
          <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
            {/* {canWrite() && (
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setType(ActionType.Edit);
                  handleOpenEditDialogForm(row.original);
                }}
              />
            )} */}
            <ActionColumn type={ActionType.Details} action={() => gotoDetailPage(row.original)} />
          </div>
        );
      },
    });
    setColumns(updateColumns);
  }, [canWrite]);

  React.useEffect(() => {
    fetchListServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPopupAdd = async () => {
    if (!(await checkServerBeforeAdd())) {
      setIsOpenAddServer(true);
      setType(ActionType.Create);
    } else setShowPopupCheckActionBeforeAdd(true);
  };

  const checkServerBeforeAdd = async () => {
    let check = true;
    try {
      const res = await sysInfoServices.sysInfo.check();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        check = data;
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      //
    }
    return check;
  };

  const handleCloseDialog = () => {
    setIsOpenEditServer(false);
    setIsOpenAddServer(false);
    fetchListServer();
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listSystemInformation.map(ProgressStatusMap)}
                  isLoading={isLoading}
                  // addAction={canWrite() ? openPopupAdd : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <OperatingEdit
        type={type}
        isOpen={isOpenEditServer}
        onClose={handleCloseDialog}
        onSaveSuccess={() => fetchListServer()}
        device={serverData}
        title="Server"
      />
      <OperatingEdit type={type} isOpen={isOpenAddServer} onClose={handleCloseDialog} onSaveSuccess={() => fetchListServer()} title="Server" />
      {/* <DialogCustom
        open={showPopupCheckActionBeforeAdd}
        title="In Progress"
        handleCancel={() => setShowPopupCheckActionBeforeAdd(false)}
        isShowDisplayOk={false}
        textCancel="OK"
      >
        <span style={{ fontSize: 13, color: '#19233C' }}>Processing request. Please await a few minutes.</span>
      </DialogCustom> */}
    </>
  );
}
