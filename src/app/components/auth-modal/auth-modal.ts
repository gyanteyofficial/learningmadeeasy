import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.html',
  styleUrl: './auth-modal.css',
})
export class AuthModalComponent {
  @Input() mode: 'login' | 'signup' = 'login';
  @Output() close = new EventEmitter<void>();

  auth = inject(AuthService);
  name = '';
  email = '';
  password = '';
  loading = false;
  error = '';

  switchMode(m: 'login' | 'signup') {
    this.mode = m;
    this.error = '';
  }

  onBackdrop(evt: MouseEvent) {
    if ((evt.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close.emit();
    }
  }

  async submit() {
    this.error = '';
    this.loading = true;
    try {
      if (this.mode === 'signup') {
        if (!this.name.trim()) {
          throw new Error('Name is required');
        }
        await this.auth.register(this.name.trim(), this.email.trim(), this.password);
      } else {
        await this.auth.login(this.email.trim(), this.password);
      }
      this.close.emit();
    } catch (e: any) {
      this.error = e?.message || 'Something went wrong';
    } finally {
      this.loading = false;
    }
  }
}
