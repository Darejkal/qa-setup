import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import PageHeader from "components/pageheader/pageheader";
import { BasicTable } from "components/dataTable/basicTable";
import { useDispatch } from "react-redux";
import ActionColumn from "components/actionColumn/actionColumn";
import { getData } from "helpers/responseServices";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import LoadingDialog from "components/Dialog/loading";
import ContentTypeService from "services/contentTypeServices";
import ContentTypeFieldService from "services/contentTypeFieldServices";
import { useSearchParams } from "react-router-dom";
import { PATH_NAME } from "configs";
import "./styles.scss";

export default function ContentTypes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParams = new URLSearchParams(location.search);
  if (!queryParams.has("page") || !queryParams.has("limit")) {
    queryParams.set("page", 1);
    queryParams.set("limit", 10);
    setSearchParams({ page: 1, limit: 10 });
  }
  const page = Number(queryParams.get("page"));
  const limit = Number(queryParams.get("limit"));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [contentTypeList, setContentTypeList] = useState([]);
  const columns = useMemo(() => {
    return [
      {
        field: "name",
        headerName: "Content Type",
        headerAlign: "left",
        align: "left",
        width: 900,
        filterable: false,
        disableColumnMenu: true,
        sortable: true,
        Cell: ({ row, data }) => {
          return (
            <div
              onClick={() => {
                navigate(
                  `${PATH_NAME.CONTENT_TYPE_DETAIL}?id=${row.original.id}`
                );
              }}
              className="content-type-name"
              style={{ display: "flex", gap: "8px", justifyContent: "left" }}
            >
              {row.original.name}
            </div>
          );
        },
      },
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
            <div
              style={{ display: "flex", gap: "8px", justifyContent: "center" }}
            >
              {row.original.id && (
                <ActionColumn
                  type={ActionType.Copy}
                  useAutoDialog={true}
                  action={() => {
                    copyContentType(row.original.id);
                  }}
                  title="Do you want to make a copy of this Content Type?"
                  // confirmText={`Do you want to delete this Content Type?`}
                />
              )}
              {row.original.id && (
                <ActionColumn
                  type={ActionType.Delete}
                  action={() => handleConfirmDelete(row.original.id)}
                  useAutoDialog
                  confirmText={`Do you want to delete this Content Type?`}
                />
              )}
            </div>
          );
        },
      },
    ];
  }, []);

  const [isCopying, setisCopying] = useState(false);
  const [progressCopying, setProgressCopying] = useState(false);
  const copyContentType = async (id) => {
    try {
      setisCopying(true);
      setProgressCopying("Getting Content type data");
      let res = await ContentTypeService.fetchById(id);
      const CTDetail = res.data.data;
      const CTFields = res.data.data.fields;

      // copy content type detail
      const newCT = await copyContentTypeOnly(CTDetail);

      // copy content type fields
      for (let i = 0; i < CTFields.length; i++) {
        setProgressCopying(`Copying Field ${i + 1} of ${CTFields.length}`);
        await ContentTypeFieldService.create({
          name: CTFields[i].name,
          type: CTFields[i].type,
          contentTypeId: newCT.id,
        });
      }

      // fetch all content types
      fetchAllContentTypes();
      dispatch(Message.Success.Create("Content Type"));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setisCopying(false);
    }
  };

  const copyContentTypeOnly = async (CTDetail) => {
    let index = 0;
    while (true) {
      try {
        let name = `Copy of ${CTDetail.name}`;
        if (index > 0) {
          name = `Copy (${index}) of ${CTDetail.name}`;
        }
        const newRes = await ContentTypeService.create({ name: name });
        return newRes.data.data;
      } catch (error) {
        index = index + 1;
      }
    }
  };

  const fetchAllContentTypes = async () => {
    try {
      setIsLoading(true);
      const res = await ContentTypeService.fetchAll();
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        setContentTypeList(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllContentTypes();
  }, []);

  const handleConfirmDelete = async (id, showDialog = true) => {
    try {
      setIsLoading(true);
      const res = await ContentTypeService.deleteById(id);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        fetchAllContentTypes();
        if (showDialog) {
          dispatch(Message.Success.Delete("Content Type"));
        }
      } else dispatch(Message.Error.Delete(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show(error.message));
    } finally {
      setIsLoading(false);
    }
  };

  const createEmptyContentType = async () => {
    try {
      const create = await ContentTypeService.create({
        name: "",
      });
      const { data } = getData(create);
      return data;
    } catch (err) {
      dispatch(Message.Error.Show(err.message));
    }
  };

  const addNewRow = async () => {
    const create = await createEmptyContentType();
    navigate(`${PATH_NAME.CONTENT_TYPE_DETAIL}?id=${create.id}`, {
      state: { showCancel: true },
    });
  };

  const settingAction = [
    { action: addNewRow, buttonTitle: "Add", variant: "primary" },
  ];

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

  const table = useRef(null);

  return (
    <>
      <PageHeader title="Content Type Management" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Body>
              <div className="table-responsive" ref={table}>
                <BasicTable
                  columns={columns}
                  data={contentTypeList}
                  isLoading={isLoading}
                  actions={settingAction}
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
      <LoadingDialog open={isCopying} title="Copying Content Type">
        <div className="text-center">
          <span>{progressCopying}</span>
        </div>
      </LoadingDialog>
    </>
  );
}
