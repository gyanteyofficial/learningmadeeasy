import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface Pdf {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  is_paid: boolean;
  price_paise: number;
  purchased: boolean;
}

export interface Faq {
  question: string;
  answer: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  readonly api = environment.backendUrl + '/api';

  private async req<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(this.api + path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
      ...init,
    });
    if (!res.ok) {
      let msg = res.statusText;
      try {
        const data = await res.json();
        msg = data?.detail || msg;
      } catch {}
      throw new Error(typeof msg === 'string' ? msg : 'Request failed');
    }
    return res.json();
  }

  listPdfs() {
    return this.req<{ free: Pdf[]; paid: Pdf[] }>('/pdfs');
  }

  listFaqs() {
    return this.req<{ faqs: Faq[] }>('/faqs');
  }

  downloadUrl(pdfId: string) {
    return `${this.api}/pdfs/${pdfId}/download`;
  }

  async downloadPdf(pdf: Pdf) {
    const res = await fetch(this.downloadUrl(pdf.id), { credentials: 'include' });
    if (!res.ok) {
      let msg = 'Download failed';
      try {
        const data = await res.json();
        msg = data?.detail || msg;
      } catch {}
      throw new Error(msg);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pdf.slug}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  createOrder(pdfId: string) {
    return this.req<{
      order_id: string;
      amount: number;
      currency: string;
      key_id: string;
      pdf_title: string;
      user_name: string;
      user_email: string;
    }>('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ pdf_id: pdfId }),
    });
  }

  verifyPayment(payload: {
    pdf_id: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    return this.req<{ ok: boolean; pdf_id: string }>('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}
