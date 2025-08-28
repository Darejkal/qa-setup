import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import PageHeader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import CaseTypeService from "services/caseTypeServiceFolder/caseTypeServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import LoadingDialog from "components/Dialog/loading";
import { CASE_TYPE_COLUMN } from "./constant";
import { PATH_NAME } from "configs";
import { getUser } from "services/localStorage";
import FieldsService from "services/caseTypeServiceFolder/FieldsService";
import WorkflowStatusService from "services/caseTypeServiceFolder/workflowStatusServices";
import WorkflowDirectionService from 'services/caseTypeServiceFolder/workflowDirectionServices';

export default function CaseType() {
  const user = useMemo(() => {
    const savedUser = getUser();
    const parseUser = JSON.parse(savedUser);
    return parseUser;
  }, []);
  const [listCaseType, setListCaseType] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const columns = useMemo(() => {
    return [
      ...CASE_TYPE_COLUMN,
      {
        field: "action",
        headerName: "Action",
        width: 100,
        headerAlign: "left",
        align: "left",
        disableColumnMenu: true,
        sortable: false,
        Cell: ({ row }) => {
          return (
            <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
              <ActionColumn
                type={ActionType.Copy}
                useAutoDialog={true}
                action={() => {
                  copyCaseType(row.original.id);
                }}
                title="Do you want to make a copy of this Case Type?"
              />
              <ActionColumn
                type={ActionType.Delete}
                action={() => {
                  handleConfirmDelete(row.original.id);
                }}
                useAutoDialog
                confirmText={`Do you want to delete this Case Type?`}
              />
            </div>
          );
        },
      },
    ];
  }, []);
  const [isFirstDelete, setIsFirstDelete] = React.useState(false);
  const handleConfirmDelete = async (id) => {
    setIsLoading(true);
    try {
      const res = await CaseTypeService.delete(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchAll();
        if (isFirstDelete) {
          dispatch(Message.Success.Delete("Case"));
        }
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
      if (error.response && error.response.status === 500) {
        dispatch(Message.Error.Create(error.response.data.message))
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const res = await CaseTypeService.fetchAll();
      const { isLoading, isSuccess, data } = getData(res);
      if (isSuccess) {
        setListCaseType(data);
        const emptyNameCaseType = data.find(item => item.name === '');
        if (emptyNameCaseType) {
          setIsFirstDelete(true);
          await handleConfirmDelete(emptyNameCaseType.id);
        }
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show(err));
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchAll();
  }, []);
  const handleAddCaseType = async () => {
    // call api create new case type; give user example case type name;
    // end then go to detail page;
    // in detail page, user has example name, and can rename and do something like add fields, workflow, transaction
    setIsLoading(true);
    try {
      const caseTypeData = {
        name: "",
      }
      const res = await CaseTypeService.create(caseTypeData);
      const { isLoading, isSuccess, data } = getData(res);
      if (isSuccess) {
        navigate(`${PATH_NAME.CASE_TYPE_DETAIL}?id=${res.data.data.id}`, { state: { showCancel: true } });
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (err) {
      dispatch(Message.Error.Show(err));
    } finally {

    }
  };
  const action = [
    { action: handleAddCaseType, buttonTitle: 'Add' }
  ];

  const [isCopying, setisCopying] = useState(false);
  const [progressCopying, setProgressCopying] = useState(false);
  const copyCaseType = async (id) => {
    setisCopying(true);
    try {
      setisCopying(true);
      setProgressCopying("Getting Content type data");
      let res = await CaseTypeService.fetchById(id);
      const CTDetail = res.data.data;
      const CTFields = res.data.data.fields;
      const status = res.data.data.workflowStatuses;
      const direction = res.data.data.workflowDirectionStatuses;

      // copy content type detail
      setProgressCopying("Copying Case Type");
      const newCT = await copyCaseTypeOnly(CTDetail);

      // copy content type fields
      for (let i = 0; i < CTFields.length; i++) {
        setProgressCopying(`Copying Field ${i + 1} of ${CTFields.length}`);
        await FieldsService.create({
          name: CTFields[i].name,
          type: CTFields[i].type,
          caseTypeId: newCT.id,
        });
      }

      // copy content type status
      for (let i = 0; i < status.length; i++) {
        setProgressCopying(`Copying status ${i + 1} of ${status.length}`);
        const resStatus = await WorkflowStatusService.create({
          name: status[i].name,
          isStart: status[i].isStart,
          isEnd: status[i].isEnd,
          caseTypeId: newCT.id,
        });
        status[i].toId = resStatus.data.data.id;
      }

      // copy content type direction
      for (let i = 0; i < direction.length; i++) {
        setProgressCopying(`Copying direction ${i + 1} of ${direction.length}`);
        const sourceStatusId = status.find(item => item.id === direction[i].sourceStatusId).toId;
        const destinationStatusId = status.find(item => item.id === direction[i].destinationStatusId).toId;
        await WorkflowDirectionService.create({
          name: direction[i].name,
          destinationStatusId: destinationStatusId,
          directionOrder: 0,
          sourceStatusId: sourceStatusId,
          caseTypeId: newCT.id,
        });
      }

      // fetch all content types
      fetchAll();
      dispatch(Message.Success.Create("Case Type"));
    } catch (error) {
      console.log(error);
      dispatch(Message.Error.Show(error.message));
    } finally {
      setisCopying(false);
    }
  }

  const copyCaseTypeOnly = async (CTDetail) => {
    let index = 0;
    while (true) {
      try {
        let name = `Copy of ${CTDetail.name}`;
        if (index > 0) {
          name = `Copy (${index}) of ${CTDetail.name}`;
        }
        const newRes = await CaseTypeService.create({ name: name });
        return newRes.data.data;
      } catch (error) {
        index = index + 1;
      }
    }
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const queryParams = new URLSearchParams(location.search);
  if (!queryParams.has("page") || !queryParams.has("limit")) {
    queryParams.set("page", 1);
    queryParams.set("limit", 10);
    setSearchParams({ page: 1, limit: 10 });
  }
  const page = Number(queryParams.get("page"));
  const limit = Number(queryParams.get("limit"));
  const onPageChange = (event) => {
    const limit = Number(searchParams.get("limit"));
    setSearchParams({
      page: event,
      limit,
    });
  };

  const onPageSizeChange = (event) => {
    let page = Number(searchParams.get("page"));
    const maxPage = Math.ceil(contentTypeList.length / event);
    if (page > maxPage) {
      page = maxPage;
    }
    setSearchParams({
      page,
      limit: event,
    });
    setContentTypeList([...contentTypeList]);
  };

  const table = React.useRef(null);
  return (
    <div>
      <PageHeader title="Case Type Management" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive" ref={table}>
                <BasicTable
                  columns={columns}
                  data={listCaseType}
                  isLoading={isLoading}
                  actions={user.is_super_admin ? action : []}
                  page={page}
                  limit={limit}
                  onPageChange={onPageChange}
                  onPageSizeChange={onPageSizeChange}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <LoadingDialog open={isCopying} title="Copying Case Type" >
        <div className="text-center">
            <span>{progressCopying}</span>
        </div>
      </LoadingDialog>
    </div>
  );
}
