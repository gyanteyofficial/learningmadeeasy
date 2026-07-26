import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthUiService {
  readonly mode = signal<'login' | 'signup' | null>(null);

  open(mode: 'login' | 'signup' = 'login') {
    this.mode.set(mode);
  }
  close() {
    this.mode.set(null);
  }
}
