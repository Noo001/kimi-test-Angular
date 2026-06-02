import { Component, input, output, effect, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Device, DeviceType, DeviceStatus } from '../../models/device.model';

@Component({
  selector: 'app-device-modal',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './device-modal.component.html',
})
export class DeviceModalComponent implements OnInit, OnDestroy {
  device = input<Device | null>(null);
  close = output<void>();
  save = output<Partial<Device>>();

  form!: FormGroup;
  isEditing = false;

  readonly deviceTypes: { value: DeviceType; label: string }[] = [
    { value: 'switch', label: 'Коммутатор' },
    { value: 'olt', label: 'OLT' },
    { value: 'ont', label: 'ONT' },
  ];

  readonly deviceStatuses: { value: DeviceStatus; label: string }[] = [
    { value: 'online', label: 'Онлайн' },
    { value: 'offline', label: 'Оффлайн' },
    { value: 'warning', label: 'Ошибка' },
  ];

  private readonly ipPattern =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  constructor(private fb: FormBuilder) {
    effect(() => {
      const d = this.device();
      if (d && this.form) {
        this.resetForm(d);
        this.isEditing = false;
      }
    });
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      type: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      ip: ['', [Validators.required, Validators.pattern(this.ipPattern)]],
      status: ['', Validators.required],
      lastSeen: ['', Validators.required],
      model: ['', Validators.required],
      firmware: ['', Validators.required],
      uptime: ['', Validators.required],
    });

    const d = this.device();
    if (d) {
      this.resetForm(d);
    }

    document.addEventListener('keydown', this.onKeydown);
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.onKeydown);
  }

  private onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      this.onClose();
    }
  };

  private resetForm(d: Device): void {
    this.form.patchValue({
      type: d.type,
      name: d.name,
      ip: d.ip,
      status: d.status,
      lastSeen: this.formatDateForInput(d.lastSeen),
      model: d.model,
      firmware: d.firmware,
      uptime: d.uptime,
    });
  }

  private formatDateForInput(date: Date): string {
    const d = new Date(date);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  onClose(): void {
    this.close.emit();
  }

  onOverlayClick(e: MouseEvent): void {
    if (e.target === e.currentTarget) {
      this.onClose();
    }
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      const d = this.device();
      if (d) {
        this.resetForm(d);
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.value;
    // Parse lastSeen from dd.MM.yyyy HH:mm back to Date
    const [datePart, timePart] = value.lastSeen.split(' ');
    const [dd, mm, yyyy] = datePart.split('.');
    const [hh, min] = timePart.split(':');
    const parsedDate = new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min));

    this.save.emit({
      ...value,
      lastSeen: isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
    });
    this.isEditing = false;
  }

  getTypeLabel(type: string): string {
    return this.deviceTypes.find(t => t.value === type)?.label ?? type;
  }

  getStatusLabel(status: string): string {
    return this.deviceStatuses.find(s => s.value === status)?.label ?? status;
  }

  getStatusClass(status: string): string {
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
}
