import { apiRequest, apiUploadRequest, ENDPOINTS } from "apis/apiFileStorage";

const upload = (formData) => {
  return apiUploadRequest.post(`${ENDPOINTS.FILE.UPLOAD}`, formData);
};

const getAttachmentsByCaseId = (caseId) => {
  return apiRequest.get(`${ENDPOINTS.FILE.GET_BY_CASE_ID}/${caseId}`);
};

const removeFile = (caseAttachmentId, path) => {
  return apiRequest.post(`${ENDPOINTS.FILE.DELETE}`, {
    caseAttachmentId,
    path,
  });
};

const FileStorageService = {
  upload,
  getAttachmentsByCaseId,
  removeFile,
};

export default FileStorageService;
