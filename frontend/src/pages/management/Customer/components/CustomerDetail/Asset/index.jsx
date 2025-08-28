import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Card, Col, Row } from "react-bootstrap";
import { BasicTable } from "components/dataTable/basicTable";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from 'helpers/responseServices';
import AuditService from 'services/auditServices';
import { ActionType } from 'components/Dialog/constant';
import { Message } from 'components/Dialog/utils';
import AssetServices from 'services/assetServices';
import { MENU } from 'configs/menuNavbar';
import AssetDialog from './component/Dialog';
import { ASSET_COLUMNS, ASSET_DEFAULT } from './constant';

export default function Asset({ customer }) {
  const title = MENU.Management.Asset;
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [data, setData] = useState(ASSET_DEFAULT);
  const [type, setType] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [columns, setColumns] = React.useState([]);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const customer_id = searchParams.get('id');
  const [listAsset, setListAsset] = React.useState([]);

  const FetchListAsset = useCallback(async () => {
    setIsLoading(true);
    const params = {
      page: 1, size: 100000, customer_id: customer_id,
    };
    try {
      const res = await AssetServices.fetchAll(params);
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListAsset(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally { setIsLoading(false); }
  }, [customer_id]);

  const addAction = useCallback(() => {
    setData(ASSET_DEFAULT);
    setType(ActionType.Create);
    setOpenDialog(true);
  }, []);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await AssetServices.deleteByID(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        FetchListAsset();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: `Customer ${customer.name} - Asset`,
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  useEffect(() => {
    FetchListAsset();
    const updateColumns = [...ASSET_COLUMNS];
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
                  setData(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setData(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.given_name)}
                useAutoDialog
                confirmText={`Do you want to delete this ${title}?`}
              />
            </div>
          );
        },
      },
    );
    setColumns(updateColumns);
  }, []);

  return (
    <>
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  columns={columns}
                  data={listAsset}
                  isLoading={isLoading}
                  addAction={() => addAction()}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <AssetDialog
        title={title}
        customer={customer}
        customerId={customer_id}
        asset={data}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          FetchListAsset();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
