import { Button, Col, ProgressBar } from "react-bootstrap";
import SingleSelect from "components/input/singleSelect";
import { useMemo } from "react";

export const GlobalFilter = ({ filter, setFilter }) => {
  return (
    <Col xl={12} className="d-flex">
      <input
        value={filter || ""}
        onChange={(e) => setFilter(e.target.value)}
        className="form-control default basic-multi-select"
        style={{ width: 300 }}
        placeholder="Search..."
      />
    </Col>
  );
};
export const BasicTableFunction = ({
  tableInstance,
  actions,
  addAction,
  settingAction,
  customElement = null,
  buttonTitle,
  // onSelect,
  isLoading,
  filterOption,
  isShowFilter = true,
}) => {
  if (!Array.isArray(actions)) {
    return null;
  }
  const handleSelect = (value) => {
    if (filterOption.onSelect) {
      filterOption.onSelect(value); // Call the parent's update function
    }
  };
  const { state, setGlobalFilter } = tableInstance;

  const { globalFilter } = state;

  const isHiddenHeader = useMemo(() => {
    if (!isShowFilter && !filterOption && !customElement) return true;
    return false;
  }, [isShowFilter, filterOption, customElement]);
  return (
    <>
      {!isHiddenHeader && (
        <div className="d-flex flex-row" style={{ justifyContent: "space-between" }}>
          <div className="d-flex flex-row bd-highlight mb-3">
            {isShowFilter && <GlobalFilter filter={globalFilter} setFilter={setGlobalFilter} />}
          </div>
          <div className="d-flex" style={{ gap: 10 }}>
          {actions.map((item) => (
            <Button
              key={item.buttonTitle || Math.random().toString(36).substring(2, 7)}
              className={`btn btn-${item.variant || 'primary'} rounded-pill`}
              variant={item.variant}
              style={{ height: 36 }}
              onClick={item.action}
            >
              {item.buttonTitle || 'Action'}
            </Button>
          ))}
            </div>

          {filterOption && (
            <div className="col-md-3">
              <SingleSelect
                title={filterOption.title}
                listOptions={filterOption.selectOption}
                placeholder={filterOption.placeholder}
                onSelect={handleSelect}
                width="250px"
                selected={filterOption.selected}
                isVerticalLayout
              />
            </div>
          )}
          {customElement}
        </div>
      )}
      {isLoading && <ProgressBar variant="info" className="progress mb-3" animated now={60} />}
    </>
  );
};

export default BasicTableFunction;
