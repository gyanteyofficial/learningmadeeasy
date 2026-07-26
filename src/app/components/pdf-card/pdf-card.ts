import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Pdf } from '../../services/api.service';

@Component({
  selector: 'app-pdf-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pdf-card.html',
  styleUrl: './pdf-card.css',
})
export class PdfCardComponent {
  @Input({ required: true }) pdf!: Pdf;
  @Input() loading = false;
  @Output() action = new EventEmitter<Pdf>();

  get priceLabel(): string {
    if (!this.pdf.is_paid) return 'Free';
    return `₹${(this.pdf.price_paise / 100).toFixed(0)}`;
  }

  get actionLabel(): string {
    if (this.loading) return 'Please wait…';
    if (!this.pdf.is_paid) return 'Download';
    if (this.pdf.purchased) return 'Download';
    return `Buy · ${this.priceLabel}`;
  }
}
