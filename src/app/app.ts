import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

import { HeaderComponent } from './components/header/header';
import { FooterComponent } from './components/footer/footer';
import { AuthModalComponent } from './components/auth-modal/auth-modal';
import { AuthUiService } from './services/auth-ui.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet , 
    HeaderComponent, 
    FooterComponent, 
    AuthModalComponent

  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  authUi = inject(AuthUiService);
}
