import { Component, inject, isDevMode } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { Header } from './shared/layout/header/header';
import { AuthSessionService } from './core/services/auth-session.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  private readonly authSessionService = inject(AuthSessionService);
  private router = inject(Router);

  readonly mostrarPainelDev = isDevMode();
  readonly usuarioLogado = this.authSessionService.isAuthenticated;
  readonly login = () => this.authSessionService.loginDemo(
  'dev@stum.local',
  '12345678'
);
  readonly logout = () => this.authSessionService.logout();
  isLoginRoute = this.router.url.startsWith('/login');

  constructor() {
    // add small page transition on navigation end
    if (typeof document !== 'undefined') {
      this.router.events.subscribe((ev) => {
        if (ev instanceof NavigationEnd) {
          this.isLoginRoute = ev.urlAfterRedirects.startsWith('/login');

          const main = document.getElementById('main');
          if (main) {
            main.classList.remove('anim-fade-in');
            // force reflow
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            main.offsetWidth;
            main.classList.add('anim-fade-in');
          }
        }
      });
    }
  }
}
