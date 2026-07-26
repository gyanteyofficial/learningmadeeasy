import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class FooterComponent {
  readonly year = new Date().getFullYear();

  readonly col2 = [
    { label: 'Privacy', link: '/privacy' },
    { label: 'About', link: '/about' },
    { label: 'Terms of Service', link: '/terms' },
    { label: 'Refund Policy', link: '/refund' },
    { label: 'Contact', link: '/contact' },
  ];

  readonly col3 = [
    { label: 'Become a teacher', link: '/teach' },
    { label: 'Contribute', link: '/contribute' },
    { label: 'Affiliate Program', link: '/affiliate' },
    { label: 'Careers', link: '/careers' },
    { label: 'Press Kit', link: '/press' },
  ];
}
