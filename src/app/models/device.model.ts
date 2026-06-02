export type DeviceType = 'switch' | 'olt' | 'ont';
export type DeviceStatus = 'online' | 'offline' | 'warning';

export interface Device {
  id: string;
  type: DeviceType;
  name: string;
  ip: string;
  status: DeviceStatus;
  lastSeen: Date;
  model: string;
  firmware: string;
  uptime: string;
}

export interface DeviceFilter {
  search: string;
  type: DeviceType | 'all';
}
