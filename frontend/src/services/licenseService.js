import { apiLicense } from "apis/apiLicense";

const active = (data) => {
  return apiLicense.post(`/license/import`, data);
};

const saveEmails = (emails) => {
  const data = { emails };
  return apiLicense.put(`/license/emails`, data);
};

const fetch = () => {
  return apiLicense.get(`/license`);
};

const LicenseServices = {
  fetch,
  active,
  saveEmails,
};

export default LicenseServices;
