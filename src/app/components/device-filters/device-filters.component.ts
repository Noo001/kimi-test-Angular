import { Component, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DeviceFilter, DeviceType } from '../../models/device.model';

@Component({
  selector: 'app-device-filters',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './device-filters.component.html',
})
export class DeviceFiltersComponent {
  filterChange = output<DeviceFilter>();

  search = '';
  type: DeviceType | 'all' = 'all';

  readonly typeOptions: { value: DeviceType | 'all'; label: string }[] = [
    { value: 'all', label: 'Все типы' },
    { value: 'switch', label: 'Коммутатор' },
    { value: 'olt', label: 'OLT' },
    { value: 'ont', label: 'ONT' },
  ];

  onSearchChange(): void {
    this.emit();
  }

  onTypeChange(): void {
    this.emit();
  }

  private emit(): void {
    this.filterChange.emit({ search: this.search, type: this.type });
  }
}
