import * as React from 'react';
import TextFieldCustom from 'components/textField/TextFieldCustom';
import { getValue } from './utils';

export default function CustomerProfile({ data }) {

  return (
    <div style={{ paddingBottom: '20px' }}>
      <TextFieldCustom label="Name" text={getValue(data, 'name')} labelWidth={200} />
      <TextFieldCustom label="ClickHouse Backup After" text={`${getValue(data, 'clickhouse_backup_after')} days`} labelWidth={200} />
      <TextFieldCustom label="Email" text={getValue(data, 'email')} labelWidth={200} />
      <TextFieldCustom label="MinIO Clear After" text={`${getValue(data, 'minio_clear_after')} days`} labelWidth={200} />
      <TextFieldCustom label="Group Name" text={getValue(data, 'customer_group')?.name ?? 'N/A'} labelWidth={200} />
    </div>
  );
}
