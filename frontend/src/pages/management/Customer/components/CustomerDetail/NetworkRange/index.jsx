import * as React from 'react';
import { BasicTable } from "components/dataTable/basicTable";
import { Card, Col, Row } from "react-bootstrap";
import CustomerServices from 'services/customerServices';
import { useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { getData } from 'helpers/responseServices';
import AuditService from 'services/auditServices';
import ActionColumn from "components/actionColumn/actionColumn";
import { parserArray, isParserArray } from 'helpers/parse';
import { isIpAddress } from 'helpers/string';
import { ActionType } from "components/Dialog/constant";
import { Message } from 'components/Dialog/utils';
import NetworkRangeDialog from './Dialog';
import { COLUMN_NETWORK_RANGE } from './constant';

export default function NetworkRange({ customer }) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const customer_id = searchParams.get('id');

  const columns = [
    ...COLUMN_NETWORK_RANGE,
    {
      field: 'action',
      headerName: 'Action',
      width: 120,
      headerAlign: 'center',
      align: 'center',
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
          <div style={{ display: "flex", gap: '8px', justifyContent: 'center' }} >
            <ActionColumn
              type={ActionType.Details}
              action={() => {
                setNetworkRange(row.original);
                setType(ActionType.Details);
                setIsOpenDialog(true);
              }}
            />
            <ActionColumn
              type={ActionType.Edit}
              action={() => {
                setNetworkRange(row.original);
                setType(ActionType.Edit);
                setIsOpenDialog(true);
              }}
            />
            <ActionColumn
              type={ActionType.Delete}
              action={() => handleConfirmDelete(row.original.id, row.original.name)}
              useAutoDialog
              confirmText='Do you want to delete Network Range?'
            />
          </div>
        );
      },
    },
  ];
  const dispatch = useDispatch();
  const [isOpenDialog, setIsOpenDialog] = React.useState(false);
  const [type, setType] = React.useState('');
  const [networkRange, setNetworkRange] = React.useState({
    name: '',
    value: '',
    customer_id: Number(customer_id),
  });

  const handleAdd = () => {
    setIsOpenDialog(true);
    setType(ActionType.Create);
    setNetworkRange({
      name: '',
      value: '',
      customer_id: Number(customer_id),
    });
  };

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await CustomerServices.deleteNetworkRange(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchAllNetwork();
        dispatch(Message.Success.Delete('Network IP'));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: `Customer ${customer.name} - Network Range`,
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };
  const [networks, setNetworks] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const fetchAllNetwork = async () => {
    setIsLoading(true);
    const id = Number(customer_id);
    try {
      const res = await CustomerServices.getNetworksById(id);
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setNetworks(data.map((item) => ({
          ...item,
          value: getValue(item.value),
        })));
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally { setIsLoading(false); }
  };

  const getValue = (item) => {
    const parser = parserArray(item);
    if (isParserArray(item)) {
      if (parser.length === 1 && !isIpAddress(parser[0])) {
        return parser[0];
      }
    }
    return item;
  };
  React.useEffect(() => {
    fetchAllNetwork();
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
                  data={networks}
                  isLoading={isLoading}
                  addAction={handleAdd}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <NetworkRangeDialog
        customer={customer}
        title='Network Range'
        networkRange={networkRange}
        type={type}
        openDialog={isOpenDialog}
        onOk={() => {
          setIsOpenDialog(false);
          fetchAllNetwork();
        }}
        onCancel={() => setIsOpenDialog(false)}
      />
    </>
  );
}
