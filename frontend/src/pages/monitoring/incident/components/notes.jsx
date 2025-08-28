import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Col, Row, Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import IncidentService from "services/incidentService";
import { USER_ROLE } from "configs";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant.jsx";
import { MENU } from "configs/menuNavbar";
import AuditService from "services/auditServices";
import { BasicTable } from "components/dataTable/basicTable";
import { NOTE_COLUMNS } from "../constant";
import ActionColumn from "components/actionColumn/actionColumn";
import ActionDialog from "components/Dialog/actionDialog";

export default function Notes({ incidentID, incidentDetail }) {
  const dispatch = useDispatch();
  const title = MENU.Monitoring.Notes;
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);
  const role = useSelector(roleSelector);
  const canWrite = () => {
    return role && [USER_ROLE.ADMINISTRATOR, USER_ROLE.OPERATOR].includes(role);
  };
  const columns = [...NOTE_COLUMNS];
  columns.push({
    field: "action",
    headerName: "Action",
    width: 120,
    headerAlign: "center",
    align: "center",
    disableColumnMenu: true,
    sortable: false,
    Cell: ({ row }) => (
      <div className="d-flex justify-content-around">
        <ActionColumn
          type={ActionType.Edit}
          action={() => {
            setNote(row);
            setType(ActionType.Edit);
            setOpenDialog(true);
          }}
        />
      </div>
    ),
  });
  const [noteValue, setNoteValue] = useState("");
  const [note, setNote] = useState({
    note: "",
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [type, setType] = useState(ActionType.Create);
  const [dataNotes, setDataNotes] = useState([]);

  const getDataNotes = async () => {
    try {
      const res = await IncidentService.getNotesById(incidentID);
      const { isSuccess, errorMessage, data } = getData(res);
      if (isSuccess) {
        setDataNotes(data);
        setIsLoadingNotes(false);
      } else {
        // dispatch(Message.Error.Show(errorMessage))
      }
    } catch (error) {
      //
    }
  };

  const createNote = async (newNote) => {
    try {
      const res = await IncidentService.addNote({
        ...newNote,
        incident_id: incidentID,
      });
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        setIsLoadingNotes(true);
        getDataNotes();
        setOpenDialog(false);
        // dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: `${incidentDetail.rule_name} - Notes ${newNote.note}`,
          objectType: "Incident",
        });
      } else {
        // dispatch(Message.Error.Create(errorMessage))
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };

  const editNote = async (newNote) => {
    const note = newNote.original;
    try {
      const res = await IncidentService.editNote(note.id, {
        note: newNote.note,
        incident_id: incidentID,
      });
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        setIsLoadingNotes(false);
        getDataNotes();
        setOpenDialog(false);
        // dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectName: `${incidentDetail.rule_name} - Notes ${newNote.note}`,
          objectType: "Incident",
        });
      } else {
        // dispatch(Message.Error.Edit(errorMessage))
      }
    } catch (error) {
      // dispatch(Message.Error.Show());
    }
  };

  const confirmNoteDialog = async () => {
    let messageError = "";
    let errorNote = false;
    if (noteValue.trim().length > 255) {
      messageError =
        "The length of the rule name must be less than or equal to 255 characters.";
      errorNote = true;
    }
    if (noteValue.trim() === "") {
      messageError = "Note cannot be empty.";
      errorNote = true;
    }
    if (errorNote) {
      // dispatch(Message.Error.Show(messageError));
      return;
    }
    const newNote = {
      ...note,
      note: noteValue,
    };
    switch (type) {
      case ActionType.Create:
        createNote(newNote);
        break;
      case ActionType.Edit:
        editNote(newNote);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    setIsLoadingNotes(true);
    getDataNotes();
  }, []);

  useEffect(() => {
    if (openDialog) {
      setNoteValue(note?.original ? note?.original.note : "");
    }
  }, [note, openDialog]);

  const onAdd = () => {
    setNote({ note: "" });
    setType(ActionType.Create);
    setOpenDialog(true);
  };

  return (
    <Row>
      <Col xl={12}>
        <Card className="custom-card">
          <Card.Header>
            <Card.Title>Notes</Card.Title>
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <BasicTable
                columns={columns}
                data={dataNotes}
                isLoading={isLoadingNotes}
                addAction={canWrite() ? () => onAdd() : undefined}
              />
            </div>
          </Card.Body>
        </Card>
      </Col>
      <ActionDialog
        type={type}
        title={title}
        open={openDialog}
        handleConfirm={confirmNoteDialog}
        handleCancel={() => setOpenDialog(false)}
      >
        <>
          <Form.Floating className=" mb-4">
            <Form.Control
              as="textarea"
              className=""
              placeholder="Leave a comment here"
              id="floatingTextarea"
              value={noteValue}
              onChange={(event) => {
                const newValue = event.target.value;
                setNoteValue(newValue);
              }}
            ></Form.Control>
            <label htmlFor="floatingTextarea">Note</label>
          </Form.Floating>
        </>
      </ActionDialog>
    </Row>
  );
}
