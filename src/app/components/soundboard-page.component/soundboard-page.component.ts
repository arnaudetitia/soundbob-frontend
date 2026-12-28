import { Component, HostListener, OnInit, signal } from '@angular/core';
import { SoundsServices } from '../../services/sounds.services';
import { tap } from 'rxjs';
import { Sound } from '../../model/sound.model';
import { MatGridListModule } from '@angular/material/grid-list';
import { environment } from '../../../environments/environment';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-soundboard-page.component',
  imports: [CommonModule, MatGridListModule, MatTooltipModule],
  templateUrl: './soundboard-page.component.html',
  styleUrl: './soundboard-page.component.scss',
})
export class SoundboardPageComponent implements OnInit {
  allSounds = signal<Sound[]>([]);

  lienBucket = environment.imageDirectory;

  currentPlayedSoundName = signal<string | null>(null);
  currentPlayedSound: HTMLAudioElement | null = null;

  nbCols = signal<number>(8);

  constructor(private soundSevice: SoundsServices) {}

  ngOnInit(): void {
    this.computeNbColumns(window.innerWidth);
    this.soundSevice
      .getAllSounds()
      .pipe(
        tap((sounds) => {
          this.allSounds.set(sounds);
        }),
      )
      .subscribe();
  }

  playSound(sound: Sound) {
    this.arreterSon();
    this.currentPlayedSound;
    this.currentPlayedSoundName.set(sound.son);
    this.currentPlayedSound = new Audio(
      `${environment.soundDirectory}/${this.currentPlayedSoundName()}.mp3`,
    );

    this.currentPlayedSound.loop = sound.toRepeat;
    this.currentPlayedSound.play();
    this.currentPlayedSound.onended = () => {
      this.currentPlayedSoundName.set(null);
    };
  }

  arreterSon() {
    if (this.currentPlayedSound) {
      this.currentPlayedSound.pause();
      this.currentPlayedSound.currentTime = 0;
      this.currentPlayedSoundName.set('');
      this.currentPlayedSound = null;
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.computeNbColumns(window.innerWidth);
  }

  computeNbColumns(width: number) {
    if (width > 1500) {
      this.nbCols.set(8);
    } else this.nbCols.set(Math.max(8 - (1500 - width) / 200, 3));
  }
}
