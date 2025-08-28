import * as React from 'react';
import dayjs from 'dayjs';
import { ProgressBar, Col, Card, DropdownButton, Button, Dropdown } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';

import PageHeader from 'components/pageheader/pageheader';
import TimeEntryDialog from './components/timeEntryDialog';
import { BasicTable } from 'components/dataTable/basicTable';
import ActionColumn from 'components/actionColumn/actionColumn';
import { ActionType } from 'components/Dialog/constant';
import { ACTIVES_COLUMNS, filterOptions, dateFilterOptions, formatCurrency } from './constants.jsx';
import { Message } from 'components/Dialog/utils';

import CaseActivitiesService from 'services/activityService';
import { getData } from 'helpers/responseServices';

export default function Activities({ caseId }) {
  const dispatch = useDispatch();
  const location = useLocation();
  const [isOpenTimeEntry, setIsOpenTimeEntry] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [activesList, setActivesList] = React.useState([]);
  const [originalActivesList, setOriginalActivesList] = React.useState([]);
  const [filter, setFilter] = React.useState(localStorage.getItem('activitiesFilter') || 'all');
  const [dateFilter, setDateFilter] = React.useState('All Dates');
  const [timeType, setTimeType] = React.useState("");
  const [timeObject, setTimeObject] = React.useState({});
  const [activityType, setActivityType] = React.useState('');
  React.useEffect(() => {
    const activitiesFilterLocal = localStorage.getItem('activitiesFilter') || 'all';
    setFilter(activitiesFilterLocal);
  }, []);

  const columns = React.useMemo(() => {
    const descriptionColumn = ACTIVES_COLUMNS.find((c) => c.field === "description");


    descriptionColumn.Cell = ({ row, data }) => {
      const [descriptionLength, setDescriptionLength] = React.useState(40);
      const descriptionRef = React.useRef(null);

      React.useEffect(() => {
        const handleResize = () => {
          if (descriptionRef.current) {
            const cellWidth = descriptionRef.current.offsetWidth;
            if (cellWidth < 100) {
              setDescriptionLength(10);
            } else if (cellWidth < 200) {
              setDescriptionLength(20);
            } else {
              setDescriptionLength(65);
            }
          }
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
          window.removeEventListener('resize', handleResize);
        };
      }, []);

      return (
        <div
          ref={descriptionRef}
          style={{ textDecoration: "none", fontWeight: 'bold' }}
          onMouseEnter={(e) => {
            e.target.style.textDecoration = "underline";
          }}
          onMouseLeave={(e) => {
            e.target.style.textDecoration = "none";
          }}
          onClick={() => { handleClickEdit(row.original) }}
        >
          {row.original.description.length > descriptionLength ? `${row.original.description.substring(0, descriptionLength)}...` : row.original.description}
        </div>
      );
    };

    return [
      ...ACTIVES_COLUMNS,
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
                type={ActionType.Delete}
                action={() =>
                  handleConfirmDelete(row.original)
                }
                useAutoDialog
                confirmText={`Do you want to delete this Activity?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const handleClickEdit = (data) => {
    setActivityType(data?.activityType);
    setIsOpenTimeEntry(true);
    setTimeType(ActionType.Edit);
    setTimeObject(data);
  };

  const handleConfirmDelete = async (data) => {
    try {
      const res = await CaseActivitiesService.time.delete(data?.caseActivityId);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchActivesFilter(localStorage.getItem('activitiesFilter') || 'all');
        dispatch(Message.Success.Delete(activityType === 'time' ? "Time Entry" : 'Expense Entry'));
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    } finally {

    }
  };
  const actionHeader = [
    {
      text: 'Add Time Entry',
      action: () => { setIsOpenTimeEntry(true); setTimeType(ActionType.Create); setActivityType('time') },
      variant: 'secondary'
    },
    {
      text: 'Add Expense  Entry',
      action: () => { setIsOpenTimeEntry(true); setTimeType(ActionType.Create); setActivityType('expense') },
      variant: 'teal'
    },
  ];
  const fetchActivesFilter = async (filter) => {
    switch (filter) {
      case 'all':
        await fetchAllActivities();
        break;
      case 'time':
        await fetchTimeActivities();
        break;
      case 'expense':
        await fetchExpenseActivities();
        break;
      default:
        console.error('Invalid filter type:', filter);
    }
  }
  const handleFilterChange = async (filter) => {
    setFilter(filter);
    localStorage.setItem('activitiesFilter', filter);
    await fetchActivesFilter(filter);
  };

  const handleDateFilterChange = (dateFilter) => {
    setDateFilter(dateFilter);
    filterActivitiesByDate(dateFilter);

  };
  const filterActivitiesByDate = (dateFilter) => {
    let filteredActivities = [...originalActivesList];
    if (dateFilter === 'All dates') {
      setActivesList(originalActivesList);
      return;
    }
    const today = dayjs();
    switch (dateFilter) {
      case 'Today':
        filteredActivities = filteredActivities.filter(activity => dayjs(activity.activityDate).isSame(today, 'day'));
        break;
      case 'This week':
        filteredActivities = filteredActivities.filter(activity => dayjs(activity.activityDate).isSame(today, 'week'));
        break;
      case 'This month':
        filteredActivities = filteredActivities.filter(activity => dayjs(activity.activityDate).isSame(today, 'month'));
        break;
      case 'This year':
        filteredActivities = filteredActivities.filter(activity => dayjs(activity.activityDate).isSame(today, 'year'));
        break;
      default:
        console.error('Invalid date filter:', dateFilter);
    }
    setActivesList(filteredActivities);
  }
  const fetchTimeActivities = async () => {

    try {
      const payload = {
        caseId: caseId
      }
      const res = await CaseActivitiesService.time.fetchAll(caseId ? payload : '');
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        let calculatedNonTotal = 0;
        let calculatedBillableTotal = 0;
        const result = data.map((item) => {
          const calculatedNon = item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;
          const calculatedBillable = !item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;
          calculatedNonTotal += calculatedNon;
          calculatedBillableTotal += calculatedBillable;
        });
        setNonBillTotal(calculatedNonTotal);
        setBillTotal(calculatedBillableTotal);
        setActivesList(data);
        setOriginalActivesList(data);
      }
    } catch (error) {

    } finally {

    }
  };
  const fetchExpenseActivities = async () => {
    try {
      const payload = {
        caseId: caseId
      }
      const res = await CaseActivitiesService.expense.fetchAll(caseId ? payload : '');
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        let calculatedNonTotal = 0;
        let calculatedBillableTotal = 0;
        const result = data.map((item) => {
          const calculatedNon = item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;
          const calculatedBillable = !item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;

          calculatedNonTotal += calculatedNon;
          calculatedBillableTotal += calculatedBillable;
        });
        setNonBillTotal(calculatedNonTotal);
        setBillTotal(calculatedBillableTotal);
        setActivesList(data);
        setOriginalActivesList(data);
      }
    } catch (error) {

    } finally {

    }
  };
  const [calculatedNonTotal, setNonBillTotal] = React.useState(0);
  const [calculatedBillableTotal, setBillTotal] = React.useState(0);
  const fetchAllActivities = async () => {
    const payload = {
      caseId: caseId
    }
    try {
      const res = await CaseActivitiesService.all.fetchAll(caseId ? payload : '');
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        let calculatedNonTotal = 0;
        let calculatedBillableTotal = 0;

        const result = data.map((item) => {
          const calculatedNon = item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;
          const calculatedBillable = !item.nonBillable ? (item.duration * item.rate) || (item.quantity * item.rate) : 0;

          calculatedNonTotal += calculatedNon;
          calculatedBillableTotal += calculatedBillable;
        });
        setNonBillTotal(calculatedNonTotal);
        setBillTotal(calculatedBillableTotal);
        setActivesList(data);
        setOriginalActivesList(data);
      }
    } catch (error) {

    } finally {

    }
  };
  React.useEffect(() => {
    const fetchData = async () => {
      setFilter(filter);
      const urlParams = new URLSearchParams(location.search);
      const filterParam = urlParams.get('activityFilter');
      if (filterParam) {
        setFilter(filterParam);
      }
      fetchActivesFilter(filter);
    };
    fetchData();
    return () => {
      localStorage.removeItem('activitiesFilter');
    };
  }, [location]);
  const handleOk = async () => {
    fetchActivesFilter(filter);
  };

  const [summary, setSummary] = React.useState({
    nonBillable: 0,
    billable: 0,
    quantity: 0,
  });
  const calculateSummary = () => {
    let totalNonBillable = 0;
    let totalBillable = 0;
    let totalQuantity = 0;
    if (originalActivesList && originalActivesList.length > 0) {
      originalActivesList.forEach(item => {
        if (item.activityType === 'time') {
          totalQuantity += Number(item.duration) || 0;
          totalNonBillable += (Number(item?.duration) * Number(item?.rate)) || 0;
        }
        totalBillable += Number(item.billable) || 0;
      });
    }

    setSummary({
      nonBillable: totalNonBillable,
      billable: totalBillable,
      quantity: totalQuantity,

    });
  };

  React.useEffect(() => {
    calculateSummary();
  }, [originalActivesList]);

  const lastRow = {
    quantity: `Sum: ${formatCurrency(summary.quantity)}`,
    nonBillable: `Sum: ${formatCurrency(calculatedNonTotal)}`,
    billable: `Sum: ${formatCurrency(calculatedBillableTotal)}`,
  };
  return (
    <div>
      <PageHeader title="Activities" action={actionHeader} isAction={true} />
      {isLoading && <ProgressBar className="w-100 mt-1" animated now={100} />}
      <Col xl={12} className="mt-3">
        <Card className="custom-card h-100 p-3">
          <div className="d-flex align-items-center justify-content-between pb-3">
            <div className="btn-list" style={{ display: 'flex', gap: '8px' }}>
              {filterOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={filter === option.value ? 'secondary' : 'secondary-light'}
                  className="btn btn-sm btn-wave"
                  onClick={() => handleFilterChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <DropdownButton
              id="date-filter"
              title={dateFilter}
              className="ml-2"
              size="sm"
              variant='secondary'
              style={{ backgroundColor: 'lightblue' }}
            >
              {dateFilterOptions.map((option) => (
                <Dropdown.Item
                  key={option.value}
                  onClick={() => handleDateFilterChange(option.value)}
                >
                  {option.label}
                </Dropdown.Item>
              ))}
            </DropdownButton>
          </div>
          <div className="table-responsive">
            <BasicTable
              columns={columns}
              data={activesList}
              isLoading={isLoading}
              actions={[]}
              showLastRow={lastRow}
              limit={50}
            />
          </div>
        </Card>
      </Col>

      <TimeEntryDialog
        caseId={caseId}
        title={activityType === 'time' ? "Time Entry" : "Expense Entry"}
        timeObject={timeObject}
        openDialog={isOpenTimeEntry}
        onOk={() => { handleOk() }}
        onCancel={() => setIsOpenTimeEntry(false)}
        isLoading={false}
        type={timeType}
        activityType={activityType}
      />
    </div>
  );
};