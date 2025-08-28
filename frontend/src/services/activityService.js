import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAllActivities = (params) => {
  if (params === undefined || params === null || Object.keys(params).length === 0) {
    return apiRequest.get(ENDPOINTS.ACTIVITIES.GET_ALL);
  } else {
    return apiRequest.get(`${ENDPOINTS.ACTIVITIES.GET_ALL}?caseId=${params.caseId}`);
  }
  
};
const fetchAllTimeActivities = (params) => {
  if (params === undefined || params === null || Object.keys(params).length === 0) { 
    return apiRequest.get(`${ENDPOINTS.ACTIVITIES.GET_CASE_ACTIVITIES_TIME}`);
  } else {
    return apiRequest.get(`${ENDPOINTS.ACTIVITIES.GET_CASE_ACTIVITIES_TIME}?caseId=${params.caseId}`);
  }
  
};
const fetchAllExpenseActivities = (params) => {
  if (params === undefined || params === null || Object.keys(params).length === 0) { 
    return apiRequest.get(`${ENDPOINTS.ACTIVITIES.GET_CASE_ACTIVITIES_EXPENSE}`);
  } else {
    return apiRequest.get(`${ENDPOINTS.ACTIVITIES.GET_CASE_ACTIVITIES_EXPENSE}?caseId=${params.caseId}`);

  }
};
const createTimeActivity = (data) => {
  
  if (data.activityType === 'time') {
    delete data.quantity;
  } else if (data.activityType === 'expense') {
    data.quantity = Number(data?.quantity);
    delete data?.duration
  }
  // if (data?.quantity) {
  //   data.quantity = Number(data?.quantity);
  // } else {
  //   delete data.quantity;
  // }
  if (data.caseId === "")  {
    data.caseId = null
  }
  return apiRequest.post(`${ENDPOINTS.ACTIVITIES.SOURCE}`, data);
};

const updateTimeActivity = (data) => {
  
  const dataToSend = { ...data };
  if (dataToSend.activityType === 'time') {
    delete dataToSend.quantity;
  } else if (dataToSend.activityType === 'expense') {
    dataToSend.quantity = Number(dataToSend?.quantity);
    delete dataToSend?.duration
  }
  delete dataToSend.case;
  delete dataToSend.users;
  delete dataToSend?.caseActivityId;
  return apiRequest.put(`${ENDPOINTS.ACTIVITIES.SOURCE}/${data?.caseActivityId}`, dataToSend)
}
const deleteTimeActivity = (id) => {
  return apiRequest.delete(`${ENDPOINTS.ACTIVITIES.SOURCE}/${id}`);
}



const CaseActivitiesService = {
  all: {
    fetchAll: fetchAllActivities,
  },
  time: {
    fetchAll: fetchAllTimeActivities,
    create: createTimeActivity,
    update: updateTimeActivity,
    delete: deleteTimeActivity,
    all: fetchAllActivities,
  },
  expense: {
    fetchAll: fetchAllExpenseActivities,
    create: createTimeActivity,
    update: updateTimeActivity,
    delete: deleteTimeActivity,
  }
};

export default CaseActivitiesService;
