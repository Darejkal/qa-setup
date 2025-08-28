import React, { useRef, useEffect, useState } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Col, Row } from "react-bootstrap";

import { PATH_NAME } from 'configs';
import Upload from "./upload";
import FileService from "services/fileService";
import Pageheader from "components/pageheader/pageheader";
import LoadingDialog from "components/Dialog/loading";
import { checkHasPermission, PERMISSIONS } from "configs/userRole";
import tasksServices from 'services/tasksServices';

export default function FileUpload() {
  const navigate = useNavigate();
  const [listFile, setListFile] = useState([]);
  const [KBSelect, setKBSelect] = useState({});
  const [isLoading, setIsLoading] = React.useState(false);
  const [progressStr, setProgressStr] = React.useState('');
  const { kbId } = useParams();
  if (!checkHasPermission(PERMISSIONS.READ_FILES)) {
    navigate(PATH_NAME.ERROR_403);
  }
  const fetchListFile = async () => {
    if (!kbId) return;
    setIsLoading(true);
    setProgressStr('Loading files...');
    const res = await FileService.listByKbId(kbId);
    setListFile(res.data.data);
    setIsLoading(false);
  };
  const fetchKB = async () => {
    if (!kbId) return;
    setIsLoading(true);
    setProgressStr('Loading files...');
    const res = await tasksServices.KB.fetchById(kbId);
    setKBSelect(res.data.data)
    setIsLoading(false);
  };
  React.useEffect(() => {
    fetchListFile();
    fetchKB();
  }, [kbId]);

  return (
    <div>
      <Pageheader backLink={'/task/detail/' + KBSelect.taskId} title={`Knowledge Base Files: ${KBSelect.name}`} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                {/* <TaskKB
                  fetchListFile={fetchListFile}
                  KBSelect={KBSelect}
                  setKBSelect={setKBSelect}
                  setIsLoading={setIsLoading}
                  setProgressStr={setProgressStr}
                /> */}
                <Upload
                  KBSelect={KBSelect}
                  listFile={listFile}
                  fetchListFile={fetchListFile}
                  setIsLoading={setIsLoading}
                  setProgressStr={setProgressStr}
                  isLoading={isLoading}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <LoadingDialog open={isLoading} title="Progress" >
        <div className="text-center">
          <span>{progressStr}</span>
        </div>
      </LoadingDialog>
    </div>
  );
}
