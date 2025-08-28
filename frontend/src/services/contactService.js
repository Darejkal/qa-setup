import { apiRequest, ENDPOINTS } from "apis/apiCase";

const fetchAll = (type, params = {}) => {
  return apiRequest.get(`${ENDPOINTS.CONTACT.GET_ALL}/${type}`);
};
const update = (data) => {
  const dataToSend = { ...data };
  return apiRequest.put(`${ENDPOINTS.CONTACT.UPDATE}`, dataToSend);
};
const create = (data) => {
  return apiRequest.post(`${ENDPOINTS.CONTACT.CREATE}`, data);
};
const fetchById = (id) => {
  return apiRequest.get(`${ENDPOINTS.CONTACT.GET_BY_ID}/${id}`);
};
const deleteById = (id) => {
  return apiRequest.delete(`${ENDPOINTS.CONTACT.DELETE}/${id}`);
};
const fetchAllContact = () => {
  return apiRequest.get(`${ENDPOINTS.CONTACT.GET_ALL}`);
};

const getContacts = async () => {
  try {
    const resPerson = await fetchAll("person");
    const resCompany = await fetchAll("company");
    const clients = [...resPerson?.data, ...resCompany?.data].map((item) => ({
      ...item,
      id: item.contactId,
      label: item?.fullName
    }));
    return clients;
  } catch (error) {
    console.error("Error fetching user list:", error);
    return null;
  }
};
const ContactService = {
  fetchAll,
  create,
  update,
  fetchById,
  deleteById,
  fetchAllContact,
  getContacts,
};

export default ContactService;
