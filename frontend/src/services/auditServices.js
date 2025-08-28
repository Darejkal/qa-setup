import { apiRequest } from "apis/apiConfig";
import { getUser } from "./localStorage";

const fetchAll = (params) => {
  return apiRequest.get("/audit", { params });
};

const addACreationAudit = (data) => {
  try {
    const myAccount = JSON.parse(getUser());
    const requestData = {
      ...data,
      user: myAccount.username,
      action: "Create",
      ip: "",
    };
    apiRequest.post("/audit/add", requestData);
  } catch {
    //
  }
};

const addAModificationAudit = (data) => {
  try {
    const myAccount = JSON.parse(getUser());
    const requestData = {
      ...data,
      user: myAccount.username,
      action: "Modify",
      ip: "",
    };
    apiRequest.post("/audit/add", requestData);
  } catch {
    //
  }
};

const addADeletionAudit = (data) => {
  try {
    const myAccount = JSON.parse(getUser());
    const requestData = {
      ...data,
      user: myAccount.username,
      action: "Delete",
      ip: "",
    };
    apiRequest.post("/audit/add", requestData);
  } catch {
    //
  }
};

const addAChangeStatusAudit = (data) => {
  try {
    const myAccount = JSON.parse(getUser());
    const requestData = {
      ...data,
      user: myAccount.username,
      action: "Change Status",
      ip: "",
    };
    apiRequest.post("/audit/add", requestData);
  } catch {
    //
  }
};

const addAActionAudit = (data) => {
  try {
    const myAccount = JSON.parse(getUser());
    const requestData = { ...data, user: myAccount.username, ip: "" };
    apiRequest.post("/audit/add", requestData);
  } catch {
    //
  }
};

const AuditService = {
  addACreationAudit,
  addAModificationAudit,
  addADeletionAudit,
  addAChangeStatusAudit,
  addAActionAudit,
  fetchAll,
};

export default AuditService;
