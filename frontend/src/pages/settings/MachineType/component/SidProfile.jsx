import * as React from 'react';

export default function CustomerProfile({ data }) {
  return (
    <div>
      <div style={{ display: 'flex' }}>
        <p className="fw-semibold mb-0" style={{ minWidth: '100px' }}>Name</p>
        <p style={{ whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
          {data.name}
        </p>
      </div>
      <div style={{ display: 'flex' }}>
        <p className="fw-semibold mb-0" style={{ minWidth: '100px' }}>Description</p>
        <p style={{ whiteSpace: 'normal', wordBreak: 'break-word', overflowWrap: 'break-word' }}>
          {data.description}
        </p>
      </div>
    </div>
  );
}
