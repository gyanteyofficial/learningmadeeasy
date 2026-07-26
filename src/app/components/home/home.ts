import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Pdf, Faq } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { AuthUiService } from '../../services/auth-ui.service';
import { PdfCardComponent } from '../pdf-card/pdf-card';

declare const Razorpay: any;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, PdfCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  api = inject(ApiService);
  auth = inject(AuthService);
  authUi = inject(AuthUiService);

  free = signal<Pdf[]>([]);
  paid = signal<Pdf[]>([]);
  faqs = signal<Faq[]>([]);
  openFaq = signal<number | null>(0);
  loadingId = signal<string | null>(null);
  toast = signal<{ text: string; kind: 'ok' | 'err' } | null>(null);

  constructor() {
    this.load();
  }

  async load() {
    try {
      const [pdfs, faqs] = await Promise.all([this.api.listPdfs(), this.api.listFaqs()]);
      this.free.set(pdfs.free);
      this.paid.set(pdfs.paid);
      this.faqs.set(faqs.faqs);
    } catch (e: any) {
      this.showToast(e?.message || 'Failed to load content', 'err');
    }
  }

  toggleFaq(i: number) {
    this.openFaq.set(this.openFaq() === i ? null : i);
  }

  showToast(text: string, kind: 'ok' | 'err') {
    this.toast.set({ text, kind });
    setTimeout(() => this.toast.set(null), 3500);
  }

  async handlePdfAction(pdf: Pdf) {
    if (!this.auth.isAuthenticated()) {
      this.authUi.open('login');
      this.showToast('Please log in to continue', 'err');
      return;
    }
    this.loadingId.set(pdf.id);
    try {
      if (!pdf.is_paid || pdf.purchased) {
        await this.api.downloadPdf(pdf);
        this.showToast(`Downloaded ${pdf.title}`, 'ok');
      } else {
        await this.startCheckout(pdf);
      }
    } catch (e: any) {
      this.showToast(e?.message || 'Action failed', 'err');
    } finally {
      this.loadingId.set(null);
    }
  }

  private async startCheckout(pdf: Pdf) {
    const order = await this.api.createOrder(pdf.id);
    if (typeof Razorpay === 'undefined') {
      throw new Error('Payment library not loaded. Please refresh and try again.');
    }
    return new Promise<void>((resolve, reject) => {
      const rzp = new Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'Learning Made Easy',
        description: order.pdf_title,
        order_id: order.order_id,
        prefill: { name: order.user_name, email: order.user_email },
        theme: { color: '#0f172a' },
        modal: {
          ondismiss: () => {
            this.showToast('Payment cancelled', 'err');
            resolve();
          },
        },
        handler: async (res: any) => {
          try {
            await this.api.verifyPayment({
              pdf_id: pdf.id,
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
            this.paid.update((list) =>
              list.map((p) => (p.id === pdf.id ? { ...p, purchased: true } : p)),
            );
            this.showToast(`Payment successful — you own "${pdf.title}"`, 'ok');
            await this.auth.checkSession();
            resolve();
          } catch (err: any) {
            this.showToast(err?.message || 'Verification failed', 'err');
            reject(err);
          }
        },
      });
      rzp.on('payment.failed', (resp: any) => {
        this.showToast(resp?.error?.description || 'Payment failed', 'err');
        reject(new Error('payment failed'));
      });
      rzp.open();
    });
  }
}
