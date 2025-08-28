import * as React from 'react';
import { useNavigate } from 'react-router-dom';
// import { useWindowDimensions } from 'react-window';
import ActionColumn from "components/actionColumn/actionColumn";
import { TreeTable } from 'primereact/treetable'
import { Column } from 'primereact/column';
import { ActionType } from 'components/Dialog/constant';
import './styles.scss'

export default function CaseTable({ dataTable, onEdit, onDelete }) {
  const navigate = useNavigate();
  const rowClassName = (node) => {
    return { 'p-highlight': (node.children && node.children.length > 0) };
  };
  const actionTemplate = (rowData) => {
    const handleEdit = () => {
      if (onEdit) {
        onEdit(rowData);
      }
    };
    const handleDelete = () => {
      if (onDelete) {
        onDelete(rowData);
      }
    };
    return (
      <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
        <ActionColumn
          type={ActionType.Edit}
          disabled={rowData}
          action={() => handleEdit()}
        />
        <ActionColumn
          type={ActionType.Delete}
          action={() => handleDelete()}
        />
      </div>
    );
  };
  const renderNameCell = (rowData) => {
    const hasChildren = rowData?.children;
    const handleClick = () => {
      navigate(rowData?.data?.link)
    };
    return (
      <div style={{ display: 'flex', alignItems: 'start', flexDirection: 'row' }}>
        <span
          className="text-underline"
          style={{ color: hasChildren ? '#0D6EFD' : '#333335', cursor: hasChildren ? 'pointer' : 'default' }}
          onClick={handleClick}
        >
          {rowData?.data?.case_name}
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
  return (
    <>
      <TreeTable
        className="custom_table add-scroll1"
        // rowClassName={rowClassName}
        value={dataTable}
        scrollable
        selectionMode="single"
        expandedKeys={expandedKeys}
        onToggle={(e) => setExpandedKeys(e.value)}
      >
        <Column field="case_name" style={ {flex: 1}} header="Case Name" body={renderNameCell} expander></Column>
        <Column field="case_type" style={{width: 200}} header="Case Type"></Column>
        <Column field="assignee" style={{width: 150}} header="Assignee"></Column>
        <Column field="priority" style={{width: 100}} header="Priority"></Column>
        <Column field="due_date" style={{width: 100}} header="Due Date"></Column>
        <Column body={actionTemplate} header="Action" headerClassName="w-10rem"  style={{ width: '150px' }} />
      </TreeTable>
    </>
  )
}
