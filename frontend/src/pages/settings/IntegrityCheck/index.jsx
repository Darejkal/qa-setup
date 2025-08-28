import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import Select from "components/input/SelectionAutoComplete";
import { useDispatch } from "react-redux";
import DateTimeRangePickerV2 from "components/input/TimeRange/DateTimeRangeField.jsx";
import LabelButton from "components/Button/ButtonDefault";
import IntegrityCheckServices from "services/IntegrityCheckServices";
import { generateRandomString, htmlDecode } from "helpers/string";
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { validateDateTime } from "components/Search/Config";
import { convertTimestampToReadable } from "helpers/timeConvert";
import { getDataCheckSum } from "helpers/responseServices";
import { MENU } from "configs/menuNavbar";
import { Message } from "components/Dialog/utils";
import CheckBoxEL from "components/input/CheckBox";
import ServerSidePaginationTable from "components/dataTable/serverSidePaginationTable";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export default function CheckSum() {
  const title = MENU.Settings.IntegrityCheck;
  const dispatch = useDispatch();

  const [dateRange, setDateRange] = useState({
    stime: dayjs.utc(new Date()).subtract(6, "h").valueOf(),
    etime: dayjs.utc(new Date()).valueOf(),
  });

  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [errorStartDate, setErrorStartDate] = useState("");
  const [errorEndDate, setErrorEndDate] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [pageNumber, setPageNumber] = useState(1);

  const disabledPre = useMemo(() => isLoading || pageNumber === 1, [isLoading, pageNumber]);
  const disabledNext = useMemo(() => isLoading || pageSize > data.length, [isLoading, pageSize, data]);

  const handleStartChange = (date) => {
    setErrorStartDate("");
    if (errorEndDate !== "" && dayjs(date.valueOf()).isBefore(dayjs(dateRange.etime))) {
      setErrorEndDate("");
    }
    const validate = validateDateTime(date, dateRange.etime.valueOf());
    if (validate.error) {
      setErrorStartDate(validate.errorMessage);
    }
    const tmpStime = date.valueOf();
    setDateRange({ ...dateRange, stime: tmpStime });
  };
  const handleEndChange = (date) => {
    const validate = validateDateTime(dateRange.stime.valueOf(), date);
    if (errorStartDate !== "" && dayjs(date.valueOf()).isAfter(dayjs(dateRange.stime))) {
      setErrorStartDate("");
    }
    setErrorEndDate("");
    if (validate.error) {
      setErrorEndDate(validate.errorMessage);
    }
    const tmpEtime = date.valueOf();
    setDateRange({ ...dateRange, etime: tmpEtime });
  };
  const [coldSearch, setColdSearch] = React.useState(false);
  const handleCheckColdSearch = (event) => {
    if (event.target.checked) {
      setColdSearch(true);
    } else {
      setColdSearch(false);
    }
    setPageNumber(1);
    fetchListServer({
      page: 1,
      size: pageSize,
    });
  };
  async function fetchListServer(pagination) {
    const params = {
      ...pagination,
      stime: dateRange.stime,
      etime: dateRange.etime,
      cold_search: coldSearch,
    };
    setIsLoading(true);
    try {
      const res = await IntegrityCheckServices.fetchAll(params);
      const { isSuccess, keys, data, errorMessage } = getDataCheckSum(res);
      if (isSuccess) {
        setData(
          data.map((item) => ({
            ...item,
            id: generateRandomString(40),
          }))
        );
        setColumns(
          keys.map((item) => ({
            field: item,
            headerName: item,
            headerAlign: "left",
            align: "left",
            minWidth: 120,
            flex: 1,
            filterable: false,
            disableColumnMenu: true,
            sortable: true,
            Cell: ({ row }) => {
              let value = "";
              if (["ts_kafka_received_at", "collected_time"].includes(item)) {
                value = convertTimestampToReadable(row.original[item]);
              } else if (item === "unknown_log") {
                value = `${row.original.unknown_log}`;
              } else {
                value = htmlDecode(row.original[item]);
              }
              return (
                <div style={{ overflow: "hidden", textOverflow: "ellipsis" }} title={value}>
                  {value}
                </div>
              );
            },
          }))
        );
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      //
    } finally {
      setIsLoading(false);
    }
  }

  const nextPage = () => {
    const nextPage = pageNumber + 1;
    setPageNumber(nextPage);
    fetchListServer({
      page: nextPage,
      size: pageSize,
    });
  };

  const onChangePageOption = (value) => {
    setPageNumber(1);
    setPageSize(Number(value));
    fetchListServer({
      page: 1,
      size: Number(value),
    });
    const dataGrid = document.querySelector(".MuiDataGrid-virtualScroller");
    if (dataGrid) {
      dataGrid.scrollTop = 0;
    }
  };

  const pageSizeOptions = useMemo(
    () =>
      [10, 20, 50].map((page) => ({
        label: page,
        value: page,
      })),
    []
  );

  const getSelectedPage = (value) => {
    return pageSizeOptions.find((f) => f.value === value);
  };

  return (
    <>
      <Pageheader title={title} />
      <CheckBoxEL label="Cold Search" checked={coldSearch} onChange={handleCheckColdSearch} colorText="#1976D2" />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 0",
        }}
      >
        <div style={{ display: "flex", gap: "12px" }}>
          <DateTimeRangePickerV2
            handleEndChange={handleEndChange}
            handleStartChange={handleStartChange}
            startDate={dayjs(dateRange.stime).tz(tz)}
            endDate={dayjs(dateRange.etime).tz(tz)}
            errorStartDate={errorStartDate}
            errorEndDate={errorEndDate}
          />
          <LabelButton
            action={() => {
              setPageNumber(1);
              fetchListServer({
                page: 1,
                size: pageSize,
              });
            }}
            content="Apply"
            disabled={!!errorStartDate || !!errorEndDate}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div>Rows per page: </div>
          <Select value={getSelectedPage(Number(pageSize))} onChange={(item) => onChangePageOption(item.value)} options={pageSizeOptions} />
          <LabelButton
            content="Previous"
            action={() => {
              if (pageNumber > 1) {
                const nextPage = pageNumber - 1;
                setPageNumber(pageNumber - 1);
                fetchListServer({
                  page: nextPage,
                  size: pageSize,
                });
              }
            }}
            disabled={disabledPre}
          />
          <div>{pageNumber}</div>
          <LabelButton content="Next" action={nextPage} disabled={disabledNext} />
        </div>
      </div>
      {coldSearch && isLoading && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "10px",
            color: "#808181",
            fontSize: "13px",
            fontWeight: "bold",
          }}
        >
          <span>Cold Search may take a long time.</span>
        </div>
      )}
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <ServerSidePaginationTable
                  pagination={{
                    page: pageNumber,
                    pageSize: pageSize,
                    total: data.length,
                  }}
                  columns={columns}
                  data={data}
                  isLoading={isLoading}
                  showFooter={false}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
