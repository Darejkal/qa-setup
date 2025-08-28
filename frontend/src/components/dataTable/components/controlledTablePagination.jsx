import { PAGINATION_OPTION } from "configs/commonConfigs";
import { useMemo } from "react";
import { Button } from "react-bootstrap";

const ControlledTablePagination = ({ pagination, onPaginationChange }) => {
  const { page, pageSize, total } = pagination;

  const totalPages = useMemo(() => {
    return Math.ceil(total / pageSize);
  }, [total, pageSize]);

  const canNextPage = useMemo(() => {
    return page < totalPages;
  }, [page, totalPages]);

  const canPreviousPage = useMemo(() => {
    return page - 1 > 0;
  }, [page]);

  const gotoPage = (nextPage) => {
    const nextPagination = {
      ...pagination,
      page: nextPage,
    };
    onPaginationChange(nextPagination);
  };

  return (
    <>
      <div className="d-block d-sm-flex mt-4 ">
        {totalPages > 0 && (
          <span className="d-flex align-items-center">
            Page{" "}
            <strong>
              {page} of {totalPages}
            </strong>{" "}
          </span>
        )}
        <div className="ms-sm-auto d-flex">
          <select
            className=" selectpage border my-1 me-1 p-2"
            value={pageSize}
            onChange={(e) => {
              const nextPagination = {
                ...pagination,
                pageSize: Number(e.target.value),
              };
              onPaginationChange(nextPagination);
            }}
          >
            {PAGINATION_OPTION.PAGE_OPTION.map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                Show {pageSize}
              </option>
            ))}
          </select>
          <Button variant="" className="btn-outline-light tablebutton me-2 my-1" onClick={() => gotoPage(1)} disabled={!canPreviousPage}>
            {" << "}
          </Button>
          <Button variant="" className="btn-outline-light tablebutton me-2 my-1" onClick={() => gotoPage(page - 1)()} disabled={!canPreviousPage}>
            {" < "}
          </Button>
          <Button variant="" className="btn-outline-light tablebutton me-2 my-1" onClick={() => gotoPage(page + 1)} disabled={!canNextPage}>
            {" > "}
          </Button>
          <Button variant="" className="btn-outline-light tablebutton me-2 my-1" onClick={() => gotoPage(totalPages)} disabled={!canNextPage}>
            {" >> "}
          </Button>
        </div>
      </div>
    </>
  );
};

export default ControlledTablePagination;
