import { Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Device, DeviceStatus } from '../../models/device.model';

type SortColumn = keyof Device;

@Component({
  selector: 'app-device-table',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './device-table.component.html',
})
export class DeviceTableComponent {
  devices = input.required<Device[]>();
  sortColumn = input<SortColumn | null>(null);
  sortDirection = input<'asc' | 'desc'>('asc');

  sort = output<SortColumn>();
  openDevice = output<Device>();

  readonly columns: { key: SortColumn; label: string }[] = [
    { key: 'type', label: 'Тип' },
    { key: 'name', label: 'Имя' },
    { key: 'ip', label: 'IP-адрес' },
    { key: 'status', label: 'Статус' },
    { key: 'lastSeen', label: 'Последнее появление' },
  ];

  onSort(column: SortColumn): void {
    this.sort.emit(column);
  }

  onOpen(device: Device): void {
    this.openDevice.emit(device);
  }

  getStatusDotClass(status: DeviceStatus): string {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'offline':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-400';
    }
  }

  getStatusLabel(status: DeviceStatus): string {
    switch (status) {
      case 'online':
        return 'В сети';
      case 'offline':
        return 'Не в сети';
      case 'warning':
        return 'Предупреждение';
      default:
        return status;
    }
  }

  getTypeLabel(type: string): string {
    switch (type) {
      case 'switch':
        return 'Коммутатор';
      case 'olt':
        return 'OLT';
      case 'ont':
        return 'ONT';
      default:
        return type;
    }
  }

  sortIcon(column: SortColumn): string {
    if (this.sortColumn() !== column) return '⇅';
    return this.sortDirection() === 'asc' ? '↑' : '↓';
  }
}
