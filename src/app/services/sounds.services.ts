import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Sound } from '../model/sound.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SoundsService {
  constructor(private http: HttpClient) {}

  getAllSounds(): Observable<Sound[]> {
    return this.http.get<Sound[]>(`${environment.apiUrl}/sons`);
  }

  getAllPendingSounds(): Observable<Sound[]> {
    return this.http.get<Sound[]>(`${environment.apiUrl}/sons/pending`);
  }

  validateSound(idSound: number): Observable<void> {
    return this.http.put<void>(`${environment.apiUrl}/sons/pending/${idSound}/validate`, {});
  }
}
