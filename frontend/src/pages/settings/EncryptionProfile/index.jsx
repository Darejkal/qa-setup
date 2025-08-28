import React, { useState } from 'react';
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import EncryptionProfileServices from 'services/encryptionProfileServices';
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from 'components/Dialog/constant';
import { getData, getDataCheckSum } from 'helpers/responseServices';
import EncryptionKeyServices from 'services/encryptionKeyServices';
import logsServices from 'services/logsServices';
import { USER_ROLE } from 'configs';
import { Message } from 'components/Dialog/utils';
import { useDispatch } from 'react-redux';
import { MENU } from 'configs/menuNavbar';
import EncryptionProfileDialog from './Dialog';
import { DEFAULT_ENCRYPTION_KEY, ENCRYPTION_PROFILE_COLUMNS } from './constant';

export default function EncryptionProfile() {
  const title = MENU.Settings.LogEncryptionProfile;
  const dispatch = useDispatch();
  const [type, setType] = useState('');
  const [refresh, setRefresh] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [listEncryptionProfile, setListEncryptionProfile] = React.useState([]);
  const [encryptionProfile, setEncryptionProfile] = React.useState({});

  const [listEncryptionKey, setListEncryptionKey] = React.useState([]);
  React.useEffect(() => {
    async function fetchListEncryptionKey() {
      try {
        const params = { page: 1, size: 10000 };
        const response = await EncryptionKeyServices.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListEncryptionKey(data.map((item) => ({
            id: item.id,
            label: item.name,
            name: item.name,
          })));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) { dispatch(Message.Error.Show()); }
    }
    fetchListEncryptionKey();
  }, []);

  const [fields, setFields] = React.useState([]);
  React.useEffect(() => {
    async function getListFields() {
      try {
        const response = await logsServices.getFieldsForFilters('parsed_object');
        const { isSuccess, errorMessage, data } = getDataCheckSum(response);
        if (isSuccess) {
          const listSelect = [];
          for (const element of Object.keys(data)) {
            listSelect.push({
              label: element,
              id: element,
            });
          }
          setFields(listSelect);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) { dispatch(Message.Error.Show()); }
    }
    getListFields();
  }, []);

  const [columns, setColumns] = React.useState([]);
  React.useEffect(() => {
    async function fetchListEncryptionProfile() {
      setIsLoading(true);
      const params = { page: 1, size: 10000 };
      try {
        const response = await EncryptionProfileServices.fetchAll(params);
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListEncryptionProfile(data.map((item) => {
            const index = listEncryptionKey.findIndex((key) => key.id === item.encryption_key_id);
            return {
              ...item,
              encryption_key_name: listEncryptionKey[index]?.name,
            };
          }));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show());
      } finally { setIsLoading(false); }
    }
    fetchListEncryptionProfile();
    const updateColumns = [...ENCRYPTION_PROFILE_COLUMNS];
    updateColumns.push(
      {
        field: 'action',
        headerName: 'Action',
        width: 120,
        headerAlign: 'left',
        align: 'left',
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div style={{ display: "flex", gap: '8px', justifyContent: 'center' }} >
              <ActionColumn
                type={ActionType.Details}
                action={() => {
                  setEncryptionProfile(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Edit}
                roles={[USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR]}
                action={() => {
                  setEncryptionProfile(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
            </div>
          );
        },
      },
    );
    setColumns(updateColumns);
  }, [refresh, listEncryptionKey]);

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
                  data={listEncryptionProfile}
                  isLoading={isLoading}
                  addAction={() => {
                    setEncryptionProfile(DEFAULT_ENCRYPTION_KEY);
                    setType(ActionType.Create);
                    setOpenDialog(true);
                  }}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <EncryptionProfileDialog
        title={title}
        listEncryptionKey={listEncryptionKey}
        fields={fields}
        EncryptionProfile={encryptionProfile}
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
