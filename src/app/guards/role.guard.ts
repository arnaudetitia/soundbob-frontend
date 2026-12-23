import { CanActivateFn, Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { inject } from '@angular/core';
import moment from 'moment';
import { LocalStorageKeys } from '../model/enum/local-storage-keys.enum';

export const roleGuard: CanActivateFn = () => {
  if (environment.production) {
    const router = inject(Router);
    let role = localStorage.getItem(LocalStorageKeys.ROLE);
    if (!role || isExpired()) {
      return router.parseUrl('/login');
    }
    return true;
  }
  return true;
};

const isExpired: () => boolean = () => {
  const dateExpirationString = localStorage.getItem(LocalStorageKeys.EXPIRATION_DATE);

  if (!dateExpirationString) {
    localStorage.clear();
    return true;
  }

  const dateExpiration = moment(dateExpirationString);
  const dateCourante = moment();

  if (dateCourante.isAfter(dateExpiration)) {
    localStorage.clear();
    return true;
  }

  return false;
};
