import * as React from "react";
import referenceSetServices from "services/referenceSetServices";
import { formatDate } from "helpers/timeConvert";
import { FORMAT_TIME } from "configs";

export default function useReferenceSetValue(referenceSetId, openDialog, defaultPageSize) {
  const firstLoadRef = React.useRef(true);
  const [total, setTotal] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [listData, setListData] = React.useState([]);
  const [paginationData, setPaginationData] = React.useState([]);
  const [pagination, setPagination] = React.useState({
    page: 1,
    pageSize: defaultPageSize,
    searchText: "",
  });
  const fetchListData = async (id, pagination) => {
    setIsLoading(true);
    let limit = pagination.pageSize;
    if (firstLoadRef.current) {
      limit = 1000;
    }
    const payload = {
      page: pagination.page,
      limit: limit,
    };
    try {
      const response = await referenceSetServices.referenceSetValue.fetchAll(id, payload);
      const isSuccess = response.status === 200 && response.data.code === 2000;
      const data = response.data?.data ?? [];
      const totalCount = response.data?.total_count ?? 0;
      if (isSuccess) {
        if (firstLoadRef.current) {
          const responseData = data ?? [];
          const result = responseData.map((item) => {
            return {
              ...item,
              last_seen: formatDate(item.last_seen, FORMAT_TIME),
            };
          });
          setListData(result);
          setPaginationData(result.length > 20 ? result.slice(0, 20) : result);
        } else {
          setPaginationData(data ?? []);
        }
        setTotal(totalCount ?? 0);
      }
    } catch {
      //
    } finally {
      firstLoadRef.current = false;
      setIsLoading(false);
    }
  };

  const onPageChange = (model) => {
    setPagination({
      page: pagination.pageSize === model.pageSize ? model.page : 1,
      pageSize: model.pageSize,
      searchText: "",
    });
  };

  const refresh = () => {
    fetchListData(referenceSetId, pagination);
  };

  React.useEffect(() => {
    if (referenceSetId && openDialog) {
      fetchListData(referenceSetId, pagination);
    }
  }, [referenceSetId, openDialog, pagination]);

  React.useEffect(() => {
    if (!openDialog) {
      firstLoadRef.current = true;
      setPagination({
        page: 1,
        pageSize: defaultPageSize,
        searchText: "",
      });
      setPaginationData([]);
      setListData([]);
      setTotal(0);
    }
  }, [openDialog]);

  return {
    isLoading,
    listData,
    paginationData,
    onPageChange,
    refresh,
    pagination: {
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: total,
    },
  };
}
