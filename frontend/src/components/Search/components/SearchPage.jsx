import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import logsServices from "services/logsServices";
import { Message } from "components/Dialog/utils";
import { FORMAT_TIME } from "configs";
import { PAGINATION_OPTION } from "configs/commonConfigs";
import { intervalTime } from "components/Search/Config";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { enqueueSnackbarAction } from "stores/actions/app.action";
import { getUser } from "services/localStorage";
import { formatDate } from "helpers/timeConvert";
import AuditService from "services/auditServices";
import useListFieldLog from "./useListFieldLog";
import { checkHasRole } from "configs/userRole";
import AdvanceSearch from "../Advance";
import SearchPageTableActions from "./SearchPageTableActions";
import DialogCustom from "components/Dialog/basicDialog";
import InputNumber from "components/input/Number";
import ServerSidePaginationTable from "components/dataTable/serverSidePaginationTable";
import { setDisplayFieldForLogType, getDisplayFieldForLogType } from "services/localStorage";
import DataRowDialog from "./DataRowDialog";
import ConditionContext, { usePopupConditionContextValue } from "./ConditionContext";
import { defaultValue } from "./Filters/utils";

dayjs.extend(utc);
dayjs.extend(timezone);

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

const ROWS_EXPORT_DEFAULT = 20000;
const MIN_ROWS_EXPORT = 0;
const MAX_ROWS_EXPORT = 1000000;

export default function SearchPage(props) {
  const { title = "Search page title", logType, columnsDefault, group = false, roles } = props;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = () => checkHasRole(roles, role);
  const [params, setParams] = useState({
    ...geInitialParams(),
    columns: columnsDefault,
  });
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGINATION_OPTION.PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [trendData, setTrendData] = useState([]);
  const [columSelect, setColumSelect] = React.useState(columnsDefault);
  const [isOpenExportPopup, setIsOpenExportPopup] = useState(false);
  const [exportRows, setExportRows] = useState(ROWS_EXPORT_DEFAULT);

  const { fields, fieldData, mappedFields } = useListFieldLog(logType);
  const contextValue = usePopupConditionContextValue(mappedFields);
  const getFormatDate = (val) => {
    if (!val) return "";
    if (val.includes(","))
      return val
        .split(",")
        .filter((x) => !!x)
        .map((x) => formatDate(x, FORMAT_TIME))
        .join(",");

    return formatDate(val, FORMAT_TIME);
  };
  const handleCancelPopupExport = () => {
    setExportRows(ROWS_EXPORT_DEFAULT);
    setIsOpenExportPopup(false);
  };
  const columns = useMemo(() => {
    const tmpColumns = params?.columns ? params.columns : columnsDefault;
    setColumSelect(tmpColumns);
    return tmpColumns.map((item) => {
      const existingField = fieldData[item];
      if ((existingField && existingField.type === "time") || ["collected_time", "event_time_list"].includes(item)) {
        return {
          field: item,
          headerName: item,
          headerAlign: "center",
          align: "center",
          minWidth: 150,
          flex: 1,
          filterable: false,
          disableColumnMenu: true,
          sortable: false,
          Cell: ({ row }) => {
            const correctTime = getFormatDate(row.original[item]);
            return <span>{correctTime}</span>;
          },
        };
      }
      return {
        field: item,
        headerName: item,
        headerAlign: "center",
        align: "center",
        minWidth: 100,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          const v = row.original[item];
          if (v === false) {
            return "false";
          }
          if (v === true) {
            return "true";
          }
          return v;
        },
      };
    });
  }, [columSelect, fieldData, params]);

  const initTrend = useCallback(
    async (params) => {
      setIsLoading(true);
      try {
        const requestData = {
          ...params,
          time: {
            stime: params.time.stime,
            etime: params.time.etime,
          },
        };
        const res = await logsServices.getTrend(requestData);
        if (res.status === 200 && res.data.trend) {
          setTrendData(res.data.trend);
        }
      } catch (error) {
        if (error.response && error.response.status === 500) {
          dispatch(Message.Error.Search(error.response.data));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );
  const getListLog = useCallback(
    async (param, page) => {
      const unixTime = {
        stime: param.time.stime,
        etime: param.time.etime,
      };
      const requestData = {
        ...param,
        time: unixTime,
        columns: param.columns ? JSON.parse(JSON.stringify(param.columns)) : columSelect,
      };

      setIsLoading(true);
      try {
        const res = await logsServices.getLogs(requestData, page, pageSize);
        if (res.data.code) {
          dispatch(
            enqueueSnackbarAction({
              key: "1",
              message: res.data.param1,
              variant: "error",
            })
          );
        } else {
          setData(res.data.data);
          setTotal(res.data.total_count);
        }
      } catch (err) {
        if (err.response && err.response.status === 500) {
          dispatch(Message.Error.Search(err.response.data));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, pageSize]
  );

  const search = useCallback(
    async (params) => {
      setIsLoading(true);
      setData([]);
      setTotal(0);
      setTrendData([]);
      setPage(1);
      setParams(params);
      await getListLog(params, 1);
      await initTrend(params);
    },
    [getListLog, initTrend]
  );

  const onPaginationChange = useCallback(
    async (newPagination) => {
      if (newPagination.pageSize === pageSize && newPagination.page === page) {
        return;
      }
      if (newPagination.pageSize !== pageSize) {
        setPageSize(newPagination.pageSize);
        return;
      }
      setPage(newPagination.page);
      if (trendData.length > 0) {
        setIsLoading(true);
        try {
          const res = await logsServices.getLogsFollowTrend(params, trendData, newPagination.page, newPagination.pageSize);
          if (res.status === 200) {
            setData(res.data.data);
          } else
            dispatch(
              enqueueSnackbarAction({
                key: "1",
                message: res.data.param1,
                variant: "error",
              })
            );
        } catch (error) {
          dispatch(Message.Error.Show());
        } finally {
          setIsLoading(false);
        }
      } else {
        getListLog(params, newPagination.page);
      }
    },
    [dispatch, getListLog, pageSize, page, params, trendData]
  );

  useEffect(() => {
    const colum = getDisplayFieldForLogType(`column_${logType}`);
    if (colum) {
      setParams({
        ...geInitialParams(),
        logType,
        columns: colum,
      });
    } else {
      setParams({
        ...geInitialParams(),
        logType,
        columns: columSelect,
      });
    }
  }, [logType]);

  useEffect(() => {
    if (params?.logType) {
      search(params);
    }
    if (params?.columns) {
      setColumSelect(params.columns);
    }
  }, [params, search]);

  const [loading, setLoading] = React.useState(false);
  const hasError = () => exportRows <= MIN_ROWS_EXPORT || exportRows > MAX_ROWS_EXPORT;
  const errorMsg = () => {
    if (exportRows <= MIN_ROWS_EXPORT) return `Record must be greater than ${MIN_ROWS_EXPORT}`;
    if (exportRows > MAX_ROWS_EXPORT) return "Record must be less than or equals to 1.000.000";

    return undefined;
  };

  const callExport = async () => {
    if (hasError()) return;
    setIsOpenExportPopup(false);
    setLoading(true);
    const user = JSON.parse(getUser());
    const param = {
      email: user.email,
      stime: params.time.stime,
      etime: params.time.etime,
      columns: params.columns,
      column_names: params.columns,
      filters: params.conditions,
      total_rows: exportRows,
      order_by: "DESC",
      log_type: params.logType,
    };
    try {
      logsServices.exportLog(param);
      AuditService.addAActionAudit({
        objectName: user.username,
        objectType: `${title} File`,
        action: "Export",
      });
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setLoading(false);
      dispatch(Message.Success.Show("Exporting. File export will be sent to your email. Please wait"));
      setExportRows(ROWS_EXPORT_DEFAULT);
    }
  };

  const handleSelectFieldDisplay = (data, params) => {
    logType;
    setDisplayFieldForLogType(`column_${logType}`, data);
    setColumSelect(data);
    setParams({ ...params, columns: data });
  };
  const handleCheckColdSearch = (event) => {
    const newParams = { ...params };
    if (event.target.checked) {
      newParams.cold_search = true;
    } else {
      newParams.cold_search = false;
    }
    setParams(newParams);
  };

  const handleOpenExportDialog = () => {
    setIsOpenExportPopup(true);
  };

  const onHeaderCellClick = (column) => {
    const field = mappedFields.find((f) => f.label === column.id);
    if (!field) return;
    const existingConditionIndex = params.conditions.findIndex((f) => f.field === field.label);
    if (existingConditionIndex !== -1) {
      contextValue.openPopupCondition({
        index: existingConditionIndex,
        item: params.conditions[existingConditionIndex],
        fieldName: column.id,
      });
    } else {
      const newCondition = {
        type: field.type,
        field: field.label,
        operator: field.operators[0],
        value: defaultValue({
          type: field.type,
          field: field.label,
          operator: field.operators[0],
        }),
      };
      contextValue.openPopupCondition({
        index: -1,
        item: newCondition,
        fieldName: column.id,
      });
    }
  };

  const highlightColumn = useMemo(() => {
    return params.conditions.map((item) => item.field);
  }, [params.conditions]);

  const [rowSelected, setRowSelected] = React.useState(null);

  return (
    <ConditionContext.Provider value={contextValue}>
      <Row>
        <Col xl={12}>
          <AdvanceSearch
            title={title}
            params={params}
            setParams={setParams}
            logType={logType}
            group={group}
            roles={roles}
            columnsDefault={columnsDefault}
          />
        </Col>
      </Row>
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <ServerSidePaginationTable
                  columns={columns}
                  data={data}
                  isLoading={isLoading}
                  customElement={
                    <SearchPageTableActions
                      params={params}
                      handleCheckColdSearch={handleCheckColdSearch}
                      fields={fields}
                      handleSelectFieldDisplay={handleSelectFieldDisplay}
                      columSelect={columSelect}
                      columnsDefault={columnsDefault}
                      isExportLoading={loading}
                      isLoading={isLoading}
                      canWrite={canWrite}
                      handleOpenExportDialog={handleOpenExportDialog}
                    />
                  }
                  onPaginationChange={onPaginationChange}
                  pagination={{
                    page: page,
                    pageSize: pageSize,
                    total: total,
                  }}
                  isShowFilter={false}
                  onRowClick={(dataRow) => setRowSelected(dataRow)}
                  onHeaderCellClick={onHeaderCellClick}
                  highlightColumn={highlightColumn}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogCustom
        open={isOpenExportPopup}
        handleCancel={handleCancelPopupExport}
        handleConfirm={callExport}
        title="Confirm record(s) export"
        confirmText="Apply"
      >
        <InputNumber
          label="Record(s)"
          placeholder="Input record number"
          value={exportRows}
          onChange={(value) => setExportRows(value)}
          error={hasError()}
          helperText={errorMsg()}
          onBlur={(e) => {}}
        />
      </DialogCustom>
      <DataRowDialog
        title={title}
        rowSelected={rowSelected}
        onClose={() => {
          setRowSelected(null);
        }}
        params={params}
        fields={fields}
        logType={logType}
      />
    </ConditionContext.Provider>
  );
}
