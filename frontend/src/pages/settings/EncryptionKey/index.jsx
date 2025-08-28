import React, { useState } from 'react';
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from 'components/pageheader/pageheader';
import { BasicTable } from "components/dataTable/basicTable";
import EncryptionKeyServices from 'services/encryptionKeyServices';
import { ActionType } from 'components/Dialog/constant';
import { getData } from 'helpers/responseServices';
import { USER_ROLE } from 'configs';
import { useDispatch } from 'react-redux';
import { Message } from 'components/Dialog/utils';
import { MENU } from 'configs/menuNavbar';
import EncryptionKeyDialog from './Dialog';
import { DEFAULT_ENCRYPTION_KEY, ENCRYPTION_KEY_COLUMNS } from './constant';

export default function EncryptionKey() {
  const title = MENU.Settings.LogEncryptionKey;
  const dispatch = useDispatch();
  const [type, setType] = useState('');
  const [refresh, setRefresh] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [encryptionKey, setEncryptionKey] = React.useState({});
  const [listEncryptionKey, setListEncryptionKey] = React.useState([]);
  const [columns, setColumns] = React.useState([]);
  React.useEffect(() => {
    async function fetchListServer() {
      setIsLoading(true);
      const params = { page: 1, size: 10000 };
      try {
        const response = await EncryptionKeyServices.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListEncryptionKey(data);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally { setIsLoading(false); }
    }
    fetchListServer();
    setColumns(ENCRYPTION_KEY_COLUMNS);
  }, [refresh]);
  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listEncryptionKey}
                  isLoading={isLoading}
                  roles={[USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR]}
                  addAction={() => {
                    setEncryptionKey(DEFAULT_ENCRYPTION_KEY);
                    setType(ActionType.Create);
                    setOpenDialog(true);
                  }}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <EncryptionKeyDialog
        title={title}
        EncryptionKey={encryptionKey}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          setOpenDialog(false);
          setRefresh(!refresh);
        }}
        onCancel={() => {
          setOpenDialog(false);
        }}
      />
    </>
  );
}
