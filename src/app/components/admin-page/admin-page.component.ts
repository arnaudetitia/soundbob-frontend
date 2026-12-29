import { Component, OnInit, signal } from '@angular/core';
import { BoutonRetourComponent } from './bouton-retour/bouton-retour.component';
import { MatIconModule } from '@angular/material/icon';
import { SoundsService } from '../../services/sounds.services';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Sound } from '../../model/sound.model';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-admin-page',
  imports: [BoutonRetourComponent, MatTableModule, MatChipsModule, MatIconModule, MatButtonModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent implements OnInit {
  pendingSounds = signal<MatTableDataSource<Sound>>(new MatTableDataSource());

  lienBucket = environment.imageDirectory;

  displayedColumns = ['nom', 'tags', 'son', 'image', 'action'];

  nomSonEnEcoute = signal<string>('');
  sonEnEcoute: HTMLAudioElement | null = null;

  validatedSound = signal<number[]>([]);

  constructor(private soundService: SoundsService) {}

  ngOnInit() {
    this.soundService
      .getAllPendingSounds()
      .pipe(
        tap((pendingSounds) => {
          this.pendingSounds().data = pendingSounds.map((pendingSound) => {
            return { ...pendingSound, tags: pendingSound.tags.sort() };
          });
        }),
      )
      .subscribe();
  }

  ecouterSon(son: string) {
    if (this.sonEnEcoute) {
      this.arreterExtrait();
    }
    this.nomSonEnEcoute.set(son);
    this.sonEnEcoute = new Audio(`${environment.soundDirectory}/${this.nomSonEnEcoute()}.mp3`);
    this.sonEnEcoute.play();
    this.sonEnEcoute.onended = () => {
      this.nomSonEnEcoute.set('');
      this.sonEnEcoute = null;
    };
  }

  arreterExtrait() {
    if (this.sonEnEcoute) {
      this.sonEnEcoute.pause();
      this.sonEnEcoute.currentTime = 0;
      this.nomSonEnEcoute.set('');
      this.sonEnEcoute = null;
    }
  }

  validateSound(sound: Sound) {
    this.soundService
      .validateSound(sound.id)
      .pipe(
        tap(() => {
          this.validatedSound.update((value) => [...value, sound.id]);
        }),
      )
      .subscribe();
  }
}
