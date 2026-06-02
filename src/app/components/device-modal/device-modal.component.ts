import { Component, input, output, effect, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Device } from '../../models/device.model';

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

  private readonly ipPattern =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;

  constructor(private fb: FormBuilder) {
    effect(() => {
      const d = this.device();
      if (d && this.form) {
        this.form.patchValue({
          name: d.name,
          ip: d.ip,
          model: d.model,
          firmware: d.firmware,
          uptime: d.uptime,
        });
        this.isEditing = false;
      }
    });
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      ip: ['', [Validators.required, Validators.pattern(this.ipPattern)]],
      model: ['', Validators.required],
      firmware: ['', Validators.required],
      uptime: ['', Validators.required],
    });

    const d = this.device();
    if (d) {
      this.form.patchValue({
        name: d.name,
        ip: d.ip,
        model: d.model,
        firmware: d.firmware,
        uptime: d.uptime,
      });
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
        this.form.patchValue({
          name: d.name,
          ip: d.ip,
          model: d.model,
          firmware: d.firmware,
          uptime: d.uptime,
        });
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.value);
    this.isEditing = false;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-800';
      case 'offline':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string): string {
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
}
