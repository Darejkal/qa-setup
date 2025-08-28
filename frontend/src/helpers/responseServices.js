export const getData = (res) => ({
  isSuccess: res && res.status === 200,
  data: res?.data?.data,
  errorMessage: res?.data?.param1 ?? "Error",
  errorField: res?.data?.field ?? undefined,
  total: res?.data?.total_count ?? 0,
});
export const getData2Layer = (res) => ({
  isSuccess: res?.status && res?.data,
  data: res?.data,
  errorMessage: res?.data?.param1,
  keys: res?.data[0] && Object.keys(res?.data[0]),
});

export const getDataCheckSum = (res) => ({
  isSuccess: res?.status && res?.data,
  data: res?.data,
  errorMessage: res?.data?.param1 ?? "Error",
  keys: res?.data[0] && Object.keys(res?.data[0]),
});
export const getIncidentEventData = (res) => ({
  isSuccess: res && res.status === 200 && res.data.code === 2000,
  data: res?.data?.data?.items,
  errorMessage: res?.data?.param1 ?? "Error",
  errorField: res?.data?.field ?? undefined,
  total: res?.data?.data?.total ?? 0,
});
