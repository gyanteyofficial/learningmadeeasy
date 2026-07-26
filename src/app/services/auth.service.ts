import { Injectable, signal, computed } from '@angular/core';
//import { environment } from '../../environments/environment';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  purchased_pdfs?: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null | undefined>(undefined); // undefined = checking
  readonly user = computed(() => this._user());
  readonly isAuthenticated = computed(() => !!this._user());
  readonly isChecking = computed(() => this._user() === undefined);
  //readonly api = environment.backendUrl + '/api';
  readonly api =  'localhost:8080/api';

  constructor() {
    this.checkSession();
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(this.api + path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
      ...init,
    });
    if (!res.ok) {
      let msg = res.statusText;
      try {
        const data = await res.json();
        msg = this.formatDetail(data?.detail) || msg;
      } catch {}
      throw new Error(msg);
    }
    return res.json();
  }

  private formatDetail(d: any): string {
    if (d == null) return '';
    if (typeof d === 'string') return d;
    if (Array.isArray(d)) return d.map((e) => (e?.msg ? e.msg : JSON.stringify(e))).join(' ');
    if (typeof d?.msg === 'string') return d.msg;
    return String(d);
  }

  async checkSession() {
    try {
      const data = await this.request<{ user: User }>('/auth/me');
      this._user.set(data.user);
    } catch {
      this._user.set(null);
    }
  }

  async login(email: string, password: string) {
    const data = await this.request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await this.checkSession();
    return data.user;
  }

  async register(name: string, email: string, password: string) {
    const data = await this.request<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    await this.checkSession();
    return data.user;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this._user.set(null);
    }
  }
}
