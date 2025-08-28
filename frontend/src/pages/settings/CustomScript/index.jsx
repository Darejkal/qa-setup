import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Card, Col, Row } from "react-bootstrap";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch, useSelector } from 'react-redux';
import { roleSelector } from 'stores/selectors/auth.selector';
import { USER_ROLE } from 'configs';
import { ActionType } from 'components/Dialog/constant';
import ActionColumn from "components/actionColumn/actionColumn";
import { getData, getData2Layer } from 'helpers/responseServices';
import { Message } from 'components/Dialog/utils';
import { MENU } from 'configs/menuNavbar';
import logsServices from 'services/logsServices';
import CustomScriptServices from 'services/customScriptServices';
import AuditService from 'services/auditServices';
import CustomScriptDialog from './Dialog';
import { CUSTOM_SCRIPT_COLUMNS, CUSTOM_SCRIPT_EMPTY, LogType } from './constant';

export default function CustomScript() {
  const title = MENU.Settings.CustomScript;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = React.useCallback(() => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  }, [role]);
  const [isLoading, setIsLoading] = useState(false);
  const [custom, setCustom] = useState(CUSTOM_SCRIPT_EMPTY);
  const [type, setType] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const columns = useMemo(() => {
    return [
      ...CUSTOM_SCRIPT_COLUMNS,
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
                  setCustom(row.original);
                  setType(ActionType.Details);
                  setOpenDialog(true);
                }}
              />
              {canWrite() && <ActionColumn
                type={ActionType.Edit}
                action={() => {
                  setCustom(row.original);
                  setType(ActionType.Edit);
                  setOpenDialog(true);
                }}
              />}
              {canWrite() && <ActionColumn
                type={ActionType.Delete}
                action={() => handleConfirmDelete(row.original.id, row.original.name)}
                confirmText={`Do you want to delete this ${title}?`}
                useAutoDialog
              />}
            </div>
          );
        },
      },
    ];
  }, [canWrite]);

  const [listCustomScript, setListCustomScript] = useState([]);
  const getCustomScript = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await CustomScriptServices.fetchAll({ page: 1, size: 100000 });
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListCustomScript(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    getCustomScript();
  }, [getCustomScript]);

  const [staticFields, setStaticFields] = useState([]);
  const loadStaticFields = async () => {
    try {
      const response = await logsServices.getFieldsForFilters(LogType.Event);
      const { isSuccess } = getData2Layer(response);
      if (isSuccess) {
        const listSelect = [];
        for (const element of Object.keys(response.data)) {
          listSelect.push(element);
        }
        setStaticFields(listSelect);
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  useEffect(() => {
    loadStaticFields();
  }, []);

  const handleConfirmDelete = async (id, name) => {
    try {
      const res = await CustomScriptServices.deleteCustomScript(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getCustomScript();
        dispatch(Message.Success.Delete(title));
        AuditService.addADeletionAudit({
          objectId: id,
          objectName: name,
          objectType: 'Custom Script',
        });
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) { dispatch(Message.Error.Show()); }
  };

  return (
    <>
      <Pageheader title={title} />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive">
                <BasicTable
                  isLoading={isLoading}
                  columns={columns}
                  data={listCustomScript}
                  addAction={canWrite() ? () => {
                    setCustom(CUSTOM_SCRIPT_EMPTY);
                    setType(ActionType.Create);
                    setOpenDialog(true);
                  } : undefined}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <CustomScriptDialog
        title={title}
        staticFields={staticFields}
        CustomScript={custom}
        type={type}
        openDialog={openDialog}
        onOk={() => {
          getCustomScript();
          setOpenDialog(false);
        }}
        onCancel={() => setOpenDialog(false)}
      />
    </>
  );
}
