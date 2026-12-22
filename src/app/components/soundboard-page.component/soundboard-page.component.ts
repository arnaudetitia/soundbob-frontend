import { Component, computed, effect, OnInit, signal } from '@angular/core';
import { SoundsServices } from '../../services/sounds.services';
import { tap } from 'rxjs';
import { Sound } from '../../model/sound.model';
import { MatGridListModule } from '@angular/material/grid-list';
import { environment } from '../../environments/environment.development';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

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

  constructor(private soundSevice: SoundsServices) {}

  ngOnInit(): void {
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
}
