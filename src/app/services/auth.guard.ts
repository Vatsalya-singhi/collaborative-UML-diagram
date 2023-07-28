import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { Auth, User, authState } from '@angular/fire/auth';
import { map, tap } from 'rxjs';


export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {

  const auth: Auth = inject(Auth);
  const authState$ = authState(auth);
  const router = inject(Router);

  return authState$.pipe(
    map((user: User | null) => !!(user && user.emailVerified)),
    tap((isAuthenticated: boolean) => {
      if (!isAuthenticated) {
        router.navigate(['/login']);
        return false;
      }
      return true;
    })
  )
};
