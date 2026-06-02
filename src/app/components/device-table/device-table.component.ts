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
    { key: 'name', label: 'Имя т' },
    { key: 'ip', label: 'IP-адрес' },
    { key: 'status', label: 'Статус' },
    { key: 'lastSeen', label: 'Последняя активность т' },
  ];

  onSort(column: SortColumn): void {
    this.sort.emit(column);
  }

  onOpen(device: Device): void {
    this.openDevice.emit(device);
  }

  getStatusClass(status: DeviceStatus): string {
    switch (status) {
      case 'online':
        return 'bg-green-50 text-green-600';
      case 'offline':
        return 'bg-gray-100 text-gray-600';
      case 'warning':
        return 'bg-orange-50 text-orange-500';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  }

  getStatusLabel(status: DeviceStatus): string {
    switch (status) {
      case 'online':
        return 'Онлайн';
      case 'offline':
        return 'Оффлайн';
      case 'warning':
        return 'Ошибка';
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
}
