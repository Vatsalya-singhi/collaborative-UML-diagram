import { inject } from '@angular/core';
import { Auth, User, authState } from '@angular/fire/auth';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { map, tap } from 'rxjs';
import { SocketService } from '../service/socket.service';

export const roomGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {

  const auth: Auth = inject(Auth);
  const socketService = inject(SocketService);
  const authState$ = authState(auth);
  const router = inject(Router);

  return authState$.pipe(
    map((user: User | null) => {
      const isAuthenticated = !!(user && user.emailVerified);
      if (!isAuthenticated) {
        router.navigate(['/login']);
        return false;
      }
      const url = state.url;
      if (url === '/editor' && socketService.configuration && socketService.configuration.room != null) {
        return true;
      }
      router.navigate(['/home']);
      return false;
    })
  )


};


