import { Injectable, signal, computed } from '@angular/core';
import { Device, DeviceType, DeviceStatus, DeviceFilter } from '../models/device.model';

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomIp(): string {
  return `${rand(1, 223)}.${rand(0, 255)}.${rand(0, 255)}.${rand(1, 254)}`;
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDateWithin(days: number): Date {
  const now = new Date();
  now.setDate(now.getDate() - Math.random() * days);
  return now;
}

const DEVICE_NAMES: Record<DeviceType, string[]> = {
  switch: ['Core-SW-01', 'Access-SW-12', 'Agg-SW-03', 'Edge-SW-07', 'Dist-SW-02'],
  olt: ['OLT-Main-01', 'OLT-Sub-02', 'OLT-Remote-03', 'OLT-Backup-04'],
  ont: ['ONT-A101', 'ONT-B205', 'ONT-C307', 'ONT-D409', 'ONT-E512'],
};

const MODELS: Record<DeviceType, string[]> = {
  switch: ['Cisco Catalyst 9300', 'Juniper EX4300', 'Huawei S6730', 'D-Link DGS-1510'],
  olt: ['Huawei MA5800', 'ZTE C300', 'Nokia FX16', 'Calix E7'],
  ont: ['Huawei EG8145V5', 'ZTE F660', 'Nokia G-240W', 'Calix 844G'],
};

const FIRMWARES = ['v2.1.4', 'v3.0.1', 'v1.9.8', 'v4.2.0', 'v2.5.3'];
const UPTIMES = ['15d 4h 32m', '3d 12h 8m', '45d 1h 20m', '8h 45m', '120d 6h 15m'];
const STATUSES: DeviceStatus[] = ['online', 'offline', 'warning'];

function createMockDevices(count: number): Device[] {
  const types: DeviceType[] = ['switch', 'olt', 'ont'];
  const devices: Device[] = [];
  for (let i = 0; i < count; i++) {
    const type = randomItem(types);
    const namePool = DEVICE_NAMES[type];
    const modelPool = MODELS[type];
    devices.push({
      id: generateId(),
      type,
      name: `${randomItem(namePool)}-${rand(1, 999)}`,
      ip: randomIp(),
      status: randomItem(STATUSES),
      lastSeen: randomDateWithin(30),
      model: randomItem(modelPool),
      firmware: randomItem(FIRMWARES),
      uptime: randomItem(UPTIMES),
    });
  }
  return devices;
}

@Injectable({ providedIn: 'root' })
export class DeviceService {
  private readonly _devices = signal<Device[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  private readonly _filter = signal<DeviceFilter>({ search: '', type: 'all' });
  private readonly _sort = signal<{ column: keyof Device; direction: 'asc' | 'desc' } | null>(null);
  private readonly _pagination = signal<{ page: number; perPage: number }>({ page: 1, perPage: 10 });

  readonly devices = this._devices.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filter = this._filter.asReadonly();
  readonly sort = this._sort.asReadonly();
  readonly pagination = this._pagination.asReadonly();

  readonly filteredDevices = computed(() => {
    let list = this._devices();
    const filter = this._filter();

    if (filter.type !== 'all') {
      list = list.filter(d => d.type === filter.type);
    }
    if (filter.search.trim()) {
      const q = filter.search.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.ip.includes(q));
    }

    const sort = this._sort();
    if (sort) {
      list = [...list].sort((a, b) => {
        const aVal = a[sort.column];
        const bVal = b[sort.column];
        if (aVal == null || bVal == null) return 0;
        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return list;
  });

  readonly totalFiltered = computed(() => this.filteredDevices().length);

  readonly paginatedDevices = computed(() => {
    const { page, perPage } = this._pagination();
    const list = this.filteredDevices();
    const start = (page - 1) * perPage;
    return list.slice(start, start + perPage);
  });

  readonly totalPages = computed(() => {
    const total = this.totalFiltered();
    const perPage = this._pagination().perPage;
    return Math.max(1, Math.ceil(total / perPage));
  });

  private realtimeInterval: any = null;

  constructor() {
    this.loadMockData();
  }

  loadMockData(): void {
    this._loading.set(true);
    this._error.set(null);
    try {
      const data = createMockDevices(8);
      this._devices.set(data);
      this._pagination.update(p => ({ ...p, page: 1 }));
    } catch (e) {
      this._error.set('Ошибка загрузки данных');
    } finally {
      this._loading.set(false);
    }
  }

  generateMassiveData(): void {
    this._loading.set(true);
    this._error.set(null);
    try {
      const data = createMockDevices(100_000);
      this._devices.set(data);
      this._pagination.update(p => ({ ...p, page: 1 }));
    } catch (e) {
      this._error.set('Ошибка генерации данных');
    } finally {
      this._loading.set(false);
    }
  }

  setFilter(filter: Partial<DeviceFilter>): void {
    this._filter.update(f => ({ ...f, ...filter }));
    this._pagination.update(p => ({ ...p, page: 1 }));
  }

  setSort(column: keyof Device): void {
    this._sort.update(current => {
      if (current && current.column === column) {
        return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { column, direction: 'asc' };
    });
  }

  setPage(page: number): void {
    this._pagination.update(p => ({ ...p, page }));
  }

  setPerPage(perPage: number): void {
    this._pagination.update(p => ({ ...p, perPage, page: 1 }));
  }

  updateDevice(id: string, updates: Partial<Device>): void {
    this._devices.update(list =>
      list.map(d => (d.id === id ? { ...d, ...updates } : d))
    );
  }

  startRealtimeSimulation(intervalMs = 5000): void {
    this.stopRealtimeSimulation();
    this.realtimeInterval = setInterval(() => {
      this._devices.update(list => {
        if (list.length === 0) return list;
        const idx = Math.floor(Math.random() * list.length);
        const device = list[idx];
        const newStatus = randomItem(STATUSES);
        const updated = { ...device, status: newStatus, lastSeen: new Date() };
        return [...list.slice(0, idx), updated, ...list.slice(idx + 1)];
      });
    }, intervalMs);
  }

  stopRealtimeSimulation(): void {
    if (this.realtimeInterval) {
      clearInterval(this.realtimeInterval);
      this.realtimeInterval = null;
    }
  }
}
