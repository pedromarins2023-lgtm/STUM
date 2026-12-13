import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { of } from 'rxjs';
import { AuthSessionService } from '../../../core/services/auth-session.service';
import { Login } from './login';

describe('Login', () => {
  it('explains where to change the password after sign-in', async () => {
    await render(Login, {
      providers: [
        provideRouter([]),
        {
          provide: AuthSessionService,
          useValue: {
            login: () => of(undefined),
            cadastrar: () => of(undefined),
          },
        },
      ],
    });

    expect(
      screen.getByText('Para trocar a senha, entre e acesse Meu perfil.'),
    ).toBeTruthy();
  });
});
