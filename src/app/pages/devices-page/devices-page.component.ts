import { Component, OnInit, OnDestroy, inject, computed, signal } from '@angular/core';
import { DeviceService } from '../../services/device.service';
import { DeviceFiltersComponent } from '../../components/device-filters/device-filters.component';
import { DeviceTableComponent } from '../../components/device-table/device-table.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { DeviceModalComponent } from '../../components/device-modal/device-modal.component';
import { Device, DeviceFilter } from '../../models/device.model';

@Component({
  selector: 'app-devices-page',
  standalone: true,
  imports: [
    DeviceFiltersComponent,
    DeviceTableComponent,
    PaginationComponent,
    DeviceModalComponent,
  ],
  templateUrl: './devices-page.component.html',
})
export class DevicesPageComponent implements OnInit, OnDestroy {
  private readonly deviceService = inject(DeviceService);

  readonly loading = this.deviceService.loading;
  readonly error = this.deviceService.error;
  readonly paginatedDevices = this.deviceService.paginatedDevices;
  readonly totalPages = this.deviceService.totalPages;
  readonly totalFiltered = this.deviceService.totalFiltered;
  readonly page = computed(() => this.deviceService.pagination().page);
  readonly perPage = computed(() => this.deviceService.pagination().perPage);
  readonly sortConfig = this.deviceService.sort;

  private readonly selectedId = signal<string | null>(null);

  readonly selectedDevice = computed(() => {
    const id = this.selectedId();
    if (!id) return null;
    return this.deviceService.devices().find(d => d.id === id) ?? null;
  });

  ngOnInit(): void {
    this.deviceService.startRealtimeSimulation(5000);
  }

  ngOnDestroy(): void {
    this.deviceService.stopRealtimeSimulation();
  }

  onFilterChange(filter: DeviceFilter): void {
    this.deviceService.setFilter(filter);
  }

  onSort(column: keyof Device): void {
    this.deviceService.setSort(column);
  }

  onPageChange(page: number): void {
    this.deviceService.setPage(page);
  }

  onPerPageChange(perPage: number): void {
    this.deviceService.setPerPage(perPage);
  }

  onOpenDevice(device: Device): void {
    this.selectedId.set(device.id);
  }

  onCloseModal(): void {
    this.selectedId.set(null);
  }

  onSaveDevice(updates: Partial<Device>): void {
    const id = this.selectedId();
    if (id) {
      this.deviceService.updateDevice(id, updates);
    }
  }

  generateMassive(): void {
    this.deviceService.generateMassiveData();
  }

  get sortColumn() {
    return this.sortConfig()?.column ?? null;
  }

  get sortDirection() {
    return this.sortConfig()?.direction ?? 'asc';
  }
}
