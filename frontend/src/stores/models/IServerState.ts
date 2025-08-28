export type IServerState = {
  customer_id?: number;
  os_name: string;
  os_version: string;
  software_release_date: string;
  software_version: string;
  hardware_serial_number: string;
  ip_address: string;
  cpu: string;
  mem: string;
  disk: string;
};

export type IServerStateV1 = {
  id: number;
  ip_address: string;
  service_type: string;
};
