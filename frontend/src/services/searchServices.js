import { apiRequest, ENDPOINTS } from "apis/apiConfig";

const fetchAllHistoryQuery = (id) => {
  return apiRequest.get(
    `${ENDPOINTS.SEARCH.FETCH_HISTORY_QUERY_BY_TYPE}/${id}`
  );
};
const deleteHistory = (id) => {
  return apiRequest.delete(`${ENDPOINTS.SEARCH.DELETE_HISTORY}/${id}`);
};

const fetchHistoryQueryByTypeAndGroupID = (params) => {
  const config = {
    params: {
      type: params.type,
      groupid: params.group_id,
    },
  };
  return apiRequest.get(
    `${ENDPOINTS.SEARCH.FETCH_HISTORY_QUERY}/get_by_type_groupid`,
    config
  );
};

const searchServices = {
  fetchAllHistoryQuery,
  deleteHistory,
  fetchHistoryQueryByTypeAndGroupID,
};

export default searchServices;
