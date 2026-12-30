import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Sound, SoundVo } from '../model/sound.model';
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

  addSoundService(
    pendingSound: SoundVo,
    soundFile: File | null,
    imageFile: File | null,
  ): Observable<Sound[]> {
    const formData: FormData = new FormData();
    formData.append('sound', JSON.stringify(pendingSound));
    if (soundFile) {
      formData.append('sonFile', soundFile);
    }
    if (imageFile) {
      formData.append('imageFile', imageFile);
    }
    return this.http.post<Sound[]>(`${environment.apiUrl}/sons/pending`, formData);
  }
}
