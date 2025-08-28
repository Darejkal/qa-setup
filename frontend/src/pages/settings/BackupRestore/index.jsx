import React, { useCallback, useEffect, useState } from "react";
import { Card, Col, Row, Button } from "react-bootstrap";
import { useDispatch } from "react-redux";
import Pageheader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import backupRestoreService from "services/backupRestoreServices";
import AuditService from "services/auditServices";
import { getData } from "helpers/responseServices";
import DialogConfirmStatus from "components/Dialog/confirmDialog";
import ActionColumn from "components/actionColumn/actionColumn";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import { MENU } from "configs/menuNavbar";
import { BACKUP_RESTORE_COLUMNS } from "./constant";

export default function MachineTypeManagement() {
  const title = MENU.Settings.BackupRestore;
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [titlePopup, setTitlePopup] = useState("");
  const [contentPopup, setContentPopup] = useState("");
  const [isBackup, setIsBackup] = useState(false);
  const [idRestore, setIdRestore] = useState(0);
  const [restoreFileName, setRestoreFileName] = useState("");

  const confirmDelete = async (id, name) => {
    const res = await backupRestoreService.deleteById(id);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      dispatch(Message.Success.Delete("Backup File"));
      AuditService.addADeletionAudit({
        objectId: id,
        objectName: name,
        objectType: "Backup and Restore",
      });
    } else dispatch(Message.Error.Delete(errorMessage));
    getBackups();
  };

  const columns = [
    ...BACKUP_RESTORE_COLUMNS,
    {
      field: "action",
      headerName: "Action",
      width: 120,
      headerAlign: "left",
      align: "left",
      disableColumnMenu: true,
      sortable: false,
      Cell: ({ row }) => {
        return (
          <div
            style={{ display: "flex", gap: "8px", justifyContent: "center" }}
          >
            <ActionColumn
              type={ActionType.Restore}
              action={() => {
                checkAction(false);
                setIdRestore(row.original.id);
                setRestoreFileName(row.original.filename);
              }}
            />
            <ActionColumn
              type={ActionType.Delete}
              action={() =>
                confirmDelete(row.original.id, row.original.filename)
              }
              confirmText="Do you want to delete this Backup file?"
              useAutoDialog
            />
          </div>
        );
      },
    },
  ];

  const [listBackup, setListBackup] = useState([]);
  const getBackups = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await backupRestoreService.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setListBackup(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  }, []);
  const restoreAction = async () => {
    setIsLoading(true);
    setIsOpen(false);
    try {
      const res = await backupRestoreService.restore({ id: idRestore });
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        getBackups();
        dispatch(Message.Success.Show("Restore Successfully!"));
        AuditService.addAModificationAudit({
          objectName: restoreFileName,
          objectType: "Backup and Restore",
        });
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getBackups();
  }, [getBackups]);

  const backupAction = async () => {
    setIsOpen(false);
    setIsLoading(true);
    try {
      const payload = {
        sv: "SV03",
      };
      const res = await backupRestoreService.backup(payload);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        await getBackups();
        dispatch(Message.Success.Show("Backup Successfully!"));
        AuditService.addACreationAudit({
          objectName: "Backup",
          objectType: "Backup and Restore",
        });
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  const checkAction = (value) => {
    setIsOpen(false);
    setIsOpen(true);
    if (value) {
      setTitlePopup("Data Backup");
      setContentPopup("Would you like to back up your data?");
      setIsBackup(true);
    } else {
      setTitlePopup("Data Restore");
      setContentPopup("Would you like to restore your data?");
      setIsBackup(false);
    }
  };
  const checkConfirm = async () => {
    if (isBackup) {
      await backupAction();
    } else {
      await restoreAction();
    }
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
                  columns={columns}
                  data={listBackup}
                  isLoading={isLoading}
                  customElement={
                    <Button
                      className="btn btn-secondary rounded-pill"
                      style={{ height: 36 }}
                      onClick={() => checkAction(true)}
                    >
                      Backup{" "}
                    </Button>
                  }
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <DialogConfirmStatus
        open={isOpen}
        title={titlePopup}
        content={contentPopup}
        children={contentPopup}
        confirmAction={checkConfirm}
        handleCancel={() => setIsOpen(false)}
      />
    </>
  );
}

<i className="ri-file-copy-line"></i>