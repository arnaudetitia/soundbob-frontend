import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  constructor(private http: HttpClient) {}

  checkRole(mdpRole: string) {
    return this.http.post<{ role: string }>(environment.apiUrl + '/admin', {
      mdpRole,
    });
  }
}
