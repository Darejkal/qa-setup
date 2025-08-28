import { Button } from "react-bootstrap";

const BasicTablePagination = ({
  tableInstance,
  onPageSizeChange,
  onPageChange,
}) => {
  const {
    state,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageOptions,
    gotoPage,
    pageCount,
    setPageSize,
  } = tableInstance;
  const { pageIndex, pageSize } = state;

  return (
    <>
      <div className="d-block d-sm-flex mt-4 ">
        <span className="d-flex align-items-center">
          Page{" "}
          <strong>
            {pageIndex + 1} of {pageOptions.length}
          </strong>{" "}
        </span>
        <div className="ms-sm-auto d-flex">
          <select
            className=" selectpage border my-1 me-1 p-2"
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange && onPageSizeChange(Number(e.target.value));
              setPageSize(Number(e.target.value));
            }}
          >
            {[10, 25, 50].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                Show {pageSize}
              </option>
            ))}
          </select>
          <Button
            variant=""
            className="btn-outline-light tablebutton me-2 my-1"
            onClick={() => {
              onPageChange && onPageChange(1);
              gotoPage(0);
            }}
            disabled={!canPreviousPage}
          >
            {" << "}
          </Button>
          <Button
            variant=""
            className="btn-outline-light tablebutton me-2 my-1"
            onClick={() => {
              onPageChange && onPageChange(pageIndex);
              previousPage();
            }}
            disabled={!canPreviousPage}
          >
            {" < "}
          </Button>
          <Button
            variant=""
            className="btn-outline-light tablebutton me-2 my-1"
            onClick={() => {
              onPageChange && onPageChange(pageIndex + 2);
              nextPage();
            }}
            disabled={!canNextPage}
          >
            {" > "}
          </Button>
          <Button
            variant=""
            className="btn-outline-light tablebutton me-2 my-1"
            onClick={() => {
              onPageChange && onPageChange(pageCount - 1);
              gotoPage(pageCount - 1);
            }}
            disabled={!canNextPage}
          >
            {" >> "}
          </Button>
        </div>
      </div>
    </>
  );
};

export default BasicTablePagination;
