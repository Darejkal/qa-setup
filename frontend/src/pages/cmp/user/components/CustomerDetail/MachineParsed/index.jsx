import React, { useCallback, useEffect, useState } from 'react';
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import MachineParsedServices from 'services/machineParsedServices';
import AuditService from 'services/auditServices';
import MachineTypeServices from 'services/machineTypeServices';
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from 'helpers/responseServices';
import { ActionType } from 'components/Dialog/constant';
import EncryptionProfileServices from 'services/encryptionProfileServices';
import { Message } from 'components/Dialog/utils';
import { MENU } from 'configs/menuNavbar';
import MachineParsedDialog from './Dialog';
import { MACHINE_COLUMNS, MACHINE_DEFAULT } from './constant';

export default function MachineParsed({ customer }) {
  const title = MENU.Management.Machine;
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [machineParsed, setMachineParsed] = useState({});
  const [type, setType] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [columns, setColumns] = React.useState([]);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const customer_id = searchParams.get('id');
  const [machinesByCustomerId, setMachinesByCustomerId] = React.useState([]);

  const addAction = useCallback(() => {
    setMachineParsed(MACHINE_DEFAULT);
    setType(ActionType.Create);
    setOpenDialog(true);
  }, []);

  const [listEncryptionProfile, setListEncryptionProfile] = React.useState([]);
  React.useEffect(() => {
    async function fetchListEncryptionProfile() {
      try {
        const response = await EncryptionProfileServices.fetchAll({ page: 1, size: 10000 });
        const { isSuccess, data, errorMessage } = getData(response);
        if (isSuccess) {
          setListEncryptionProfile(data.map((item) => ({
            id: item.id,
            label: item.name,
            name: item.name,
            value: item.id,
          })));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) { dispatch(Message.Error.Show()); }
    }
    fetchListEncryptionProfile();
  }, [dispatch]);

  const getMachinesByCustomerId = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await MachineParsedServices.fetchMachinesByCustomerId(Number(customer_id));
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setMachinesByCustomerId(data?.Machine_Customer.map((item) => {
          const index = listEncryptionProfile.findIndex((EProfile) => EProfile.id === item.encryption_profile_id);
          return {
            ...item,
            encryption_profile_name: listEncryptionProfile[index]?.name,
          };
        }));
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally { setIsLoading(false); }
  }, [customer_id, dispatch, listEncryptionProfile]);

  useEffect(() => {
    getMachinesByCustomerId();
    const updateColumns = [...MACHINE_COLUMNS];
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
                  setMachineParsed(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setMachineParsed(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.machine_name)}
                useAutoDialog
                confirmText={`Do you want to delete this ${title}?`}
              />
            </div>
          );
        },
      },
    );
    setColumns(updateColumns);
  }, [getMachinesByCustomerId]);

  const [listMachineType, setListMachineType] = React.useState([]);
  React.useEffect(() => {
    async function fetchAllListMachineType() {
      try {
        const res = await MachineTypeServices.fetchAll();
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          setListMachineType(data.map((item) => (
            {
              id: item.id,
              label: item.name,
              name: item.name,
              value: item.id,
            }
          )));
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) { dispatch(Message.Error.Show()); }
    }
    fetchAllListMachineType();
  }, [dispatch]);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await MachineParsedServices.deleteMachineParsed(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getMachinesByCustomerId();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: `Customer ${customer.name} - Machine`,
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  return (
    <>
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={machinesByCustomerId}
                  isLoading={isLoading}
                  addAction={() => addAction()}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <MachineParsedDialog
        customer={customer}
        title={title}
        listEncryptionProfile={listEncryptionProfile}
        customerId={customer_id}
        listMachineType={listMachineType}
        machineParsed={machineParsed}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getMachinesByCustomerId();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
