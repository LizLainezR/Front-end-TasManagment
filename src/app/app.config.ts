import {
  APP_INITIALIZER,
  ApplicationConfig,
  PLATFORM_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';

import Aura from '@primeuix/themes/aura';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from './core/services/auth.service';

export function initializeKeycloakFactory(authService: AuthService, platformId: Object) {
  return () => {
    if (!isPlatformBrowser(platformId)) {
      return Promise.resolve(true); // Evita ejecutar Keycloak en Node.js (Server)
    }
    return authService.initialize(); // Lo ejecuta con seguridad en el Navegador (Client)
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.p-dark',
          cssLayer: false,
        },
      },
    }),
    provideAnimationsAsync(),
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptorsFromDi(), withInterceptors([authInterceptor])),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeKeycloakFactory,
      deps: [AuthService, PLATFORM_ID],
      multi: true,
    },
  ],
};
