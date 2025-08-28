import * as React from 'react';
import { OverlayTrigger, Button, Tooltip } from 'react-bootstrap'
import { TreeTable } from 'primereact/treetable'
import { Column } from 'primereact/column';
import '../../../pages/cmp/case/styles.scss';

export default function SubCaseTable({ dataTable, onEdit, onDelete, onClick, onClickCmt, selectionKeys }) {
  const rowClassName = (node) => {
    return { 'p-highlight': (node.id === selectionKeys) };
  };
  const renderContentCell = (rowData) => {

    if (rowData?.data.countContents !== 0) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
          <span
            className="text-underline"
            style={{ color: '#333335', cursor: 'default' }}
          >
            {rowData?.data.countContents == 0 ? '' : rowData?.data.countContents}
          </span>
        </div>
      );
    }
    return null;
  };
  const renderCmtCell = (rowData) => {
    const handleClick = () => {
      onClickCmt(rowData);
    }
    if (rowData?.data.countComments !== 0) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' }}>
          <span
            className="text-underline"
            style={{ color: '#333335', cursor: 'default' }}
            onClick={handleClick}
          >
            {rowData?.data.countComments === 0 ? '' : rowData?.data.countComments}
          </span>
        </div>
      );
    }
    return null;
  };
  const renderNameCell = (rowData) => {
    const hasChildren = rowData?.children;
    const handleClick = () => {
      onClick(rowData);
    };
    return (
      <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'row', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        <span
          className="text-underline"
          style={{ color: hasChildren ? '#0D6EFD' : '#333335', cursor: hasChildren ? 'pointer' : 'default' }}
          onClick={handleClick}
        >
          {rowData?.label}
        </span>
      </div>
    );
  };
  const [expandedKeys, setExpandedKeys] = React.useState({});
  React.useEffect(() => {
    const allNodeKeys = getAllNodeKeys(dataTable);
    const expandedKeysObj = {};
    allNodeKeys.forEach(key => { expandedKeysObj[key] = true; });
    setExpandedKeys(expandedKeysObj);
  }, [dataTable]);
  const getAllNodeKeys = (data) => {
    const keys = [];
    const traverse = (node) => {
      if (node) {
        keys.push(node.key);
        if (node.children) {
          node.children.forEach(traverse);
        }
      }
    }; data.forEach(traverse);
    return keys;
  };
  const renderStatusCell = (rowData) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'row' }}>
        <span
          className="text-underline"
          style={{ color: '#333335', cursor: 'default' }}
        >
          {rowData?.data?.status?.name}
        </span>
      </div>
    );
  };
  const nameColumnRef = React.useRef(null);
  const assigneeColumnRef = React.useRef(null);
  const renderAssignCell = (rowData) => {
    const assigneeText = rowData?.data?.assignee?.fullName;
    return (
      <div className="assignee-cell" ref={assigneeColumnRef} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
      {assigneeText?.length > 20 ? (
        <OverlayTrigger overlay={<Tooltip className='tooltip-info'>{rowData?.data?.assignee?.fullName}</Tooltip>} placement="top">
        <span>{`${assigneeText.substring(0, 20)}...`}</span>
        </OverlayTrigger>
      ) : (
        assigneeText
      )}
      </div>
    );
  };
  const height = window.innerHeight;
  React.useEffect(() => {
    if (nameColumnRef.current) {
      let maxWidth = 0;
      const cells = nameColumnRef.current.querySelectorAll('.p-treetable-cell-data');
      cells.forEach(cell => {
        maxWidth = Math.max(maxWidth, cell.offsetWidth);
      });
      nameColumnRef.current.style.width = `${maxWidth + 20}px`;
    }
  }, [dataTable]);
  return (
    <>
      <TreeTable
        className={`custom_table ${height > 300 ? 'add-scroll1' : ''}`}
        rowClassName={rowClassName}
        value={dataTable}
        scrollable
        // scrollHeight={height > 400 ? 'calc(100vh - 300px)' : '100%'}
        scrollHeight='calc(100vh - 300px)'
        selectionMode="single"
        expandedKeys={expandedKeys}
        onToggle={(e) => setExpandedKeys(e.value)}
      >
        <Column ref={nameColumnRef} field="case_name" header="Case Name" body={renderNameCell} expander></Column>
        <Column field="status" style={{ width: '150px' }} header="Status" body={renderStatusCell}></Column>
        <Column field="assignee" style={{ width: '150px' }} header="Assignee" body={renderAssignCell}></Column>
        <Column field="countContents" style={{ width: '100px' }} className='' header="Contents" body={renderContentCell}></Column>
        <Column field="countComments" style={{ width: '100px' }} header="Comments" body={renderCmtCell}></Column>

      </TreeTable>
    </>
  )
}
