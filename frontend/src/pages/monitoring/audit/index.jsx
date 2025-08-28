import * as React from "react";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import ServerSidePaginationTable from "components/dataTable/serverSidePaginationTable";
import TimeRange from "components/input/TimeRange/TimeRange";
import { intervalTime } from "components/Search/Config";
import { AUDIT_COLUMNS } from "./constant";
import SingleSelect from "components/input/singleSelect";
import { PAGINATION_OPTION } from "configs/commonConfigs";
import AuditService from "services/auditServices";
import UserService from "services/userService";
import { MENU } from "configs/menuNavbar";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { getData } from "helpers/responseServices";
import { convertTimestampToReadable } from "helpers/timeConvert";
import dayjs from "dayjs";
import { htmlDecode } from "helpers/string";

const geInitialParams = () => ({
  time: {
    stime: dayjs().subtract(6, "hours").valueOf(),
    etime: dayjs().valueOf(),
    selectedIntervalTime: intervalTime[0],
  },
  columns: [],
  conditions: [],
  logType: "",
  cold_search: false,
});
const Audit = () => {
  const title = MENU.Monitoring.Audit;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR].includes(role);
  }, [role]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [listAudit, setListAudit] = React.useState([]);
  const [columns, setColumns] = React.useState([]);
  const [params, setParams] = React.useState({ ...geInitialParams() });
  const [pageSize, setPageSize] = React.useState(PAGINATION_OPTION.PAGE_SIZE);
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [userList, setUserList] = React.useState([{ id: 0, label: "All" }]);
  const [userSelect, setUserSelect] = React.useState({ id: 0, label: "All" });

  const changeTime = React.useCallback(
    (time) => {
      const newPrams = { ...params, time };
      setParams(newPrams);
      setPage(1);
    },
    [params]
  );

  const onPaginationChange = React.useCallback(
    async (newPagination) => {
      if (newPagination.pageSize === pageSize && newPagination.page === page) {
        return;
      }
      if (newPagination.pageSize !== pageSize) {
        setPageSize(newPagination.pageSize);
        setPage(1);
        return;
      }
      setPage(newPagination.page);
    },
    [dispatch, pageSize, page, params]
  );

  React.useEffect(() => {
    async function fetchListUser() {
      const param = {
        page: 1,
        size: 1000,
      };
      try {
        const response = await UserService.fetchAll(param);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          const format = data.map((item) => ({
            label: item.name,
            id: item.id,
          }));
          setUserList([...userList, ...format]);
          setUserSelect(userList[0]);
        } else {
          // dispatch(Message.Error.Show(errorMessage))
        }
      } catch {
        //
      }
    }
    fetchListUser();
  }, []);
  React.useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      const param = {
        page: page,
        size: pageSize,
        user: userSelect.label,
        start_time: params.time.stime,
        end_time: params.time.etime,
      };
      if (userSelect.label === "All") {
        delete param.user;
      }
      try {
        const response = await AuditService.fetchAll(param);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          const result = data.map((item) => {
            return item.action === "Export"
              ? {
                  ...item,
                  ip: item.ip.replace("::ffff:", ""),
                  action: htmlDecode(`${item.objectType} ${item.action}`),
                  createDate: convertTimestampToReadable(item.createDate),
                }
              : {
                  ...item,
                  ip: item.ip.replace("::ffff:", ""),
                  action: htmlDecode(`${item.objectType} ${item.objectName} ${item.action}`),
                  createDate: convertTimestampToReadable(item.createDate),
                };
          });
          setListAudit(result);
          setTotal(response.data.pagination.total);
        } else {
          // dispatch(Message.Error.Show(errorMessage))
        }
      } catch (error) {
        // dispatch(Message.Error.Show());
      } finally {
        setIsLoading(false);
      }
    }
    fetchListServer();
    const updateColumns = [...AUDIT_COLUMNS];
    setColumns(updateColumns);
  }, [canWrite, page, pageSize, userSelect, params]);

  const onSelectUser = (user) => {
    setUserSelect(user);
    setPage(1);
  };
  return (
    <React.Fragment>
      <Pageheader title="Audit" heading="Monitoring" active="Audit" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <dl className="row mb-3 d-flex justify-content-between">
                <Col xl={5}>
                  <label
                    htmlFor="Select time"
                    style={{
                      color: "#333335",
                      margin: "0 0 8px",
                      fontWeight: 600,
                    }}
                  >
                    Select time
                  </label>
                  <TimeRange time={params.time} setTime={(time) => changeTime(time)} />
                </Col>
                <Col xl={3}>
                  <SingleSelect
                    title="Select User"
                    listOptions={userList}
                    onSelect={onSelectUser}
                    selected={userList[0]}
                    placeholder="Select Customer..."
                  />
                </Col>
              </dl>

              <ServerSidePaginationTable
                isShowFilter={false}
                isLoading={isLoading}
                columns={columns}
                data={listAudit}
                pagination={{
                  page: page,
                  pageSize: pageSize,
                  total: total,
                }}
                onPaginationChange={(newPagination) => onPaginationChange(newPagination)}
                pageSizeOptions={PAGINATION_OPTION.PAGE_OPTION}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  );
};

export default Audit;
