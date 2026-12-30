import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { SoundsService } from '../../services/sounds.services';
import { tap } from 'rxjs';
import { Sound } from '../../model/sound.model';
import { MatGridListModule } from '@angular/material/grid-list';
import { environment } from '../../../environments/environment';
import { CommonModule } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { SoundType } from '../../model/enum/sound-type.enum';
import { LocalStorageKeys } from '../../model/enum/local-storage-keys.enum';
import { Role } from '../../model/enum/roles.enum';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AjoutSoundDialogComponent } from './ajout-sound-dialog.component/ajout-sound-dialog.component';

@Component({
  selector: 'app-soundboard-page.component',
  imports: [
    CommonModule,
    MatGridListModule,
    MatTooltipModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './soundboard-page.component.html',
  styleUrl: './soundboard-page.component.scss',
})
export class SoundboardPageComponent implements OnInit {
  allSounds = signal<Sound[]>([]);
  displaySounds = signal<Sound[]>([]);

  lienBucket = environment.imageDirectory;

  soundFilterForm: FormGroup;

  currentPlayedSoundName = signal<string | null>(null);
  currentPlayedSound: HTMLAudioElement | null = null;

  soundTypeFilter = signal<SoundType>(SoundType.ALL);

  nbCols = signal<number>(8);

  isPortrait = signal<boolean>(false);

  openAddSoundDialogRef = inject(MatDialog);

  isAdmin = signal<boolean>(false);

  constructor(
    private soundSevice: SoundsService,
    private formBuilder: FormBuilder,
    private router: Router,
  ) {
    this.soundFilterForm = this.formBuilder.group({
      textValue: '',
      soundTypeValue: SoundType.ALL,
    });
  }

  ngOnInit(): void {
    this.computeNbColumns(window.innerWidth);
    this.computeIsPortrait(window.innerWidth);
    this.soundSevice
      .getAllSounds()
      .pipe(
        tap((sounds) => {
          this.allSounds.set(sounds);
          this.displaySounds.set(this.allSounds());
        }),
      )
      .subscribe();

    const role = localStorage.getItem(LocalStorageKeys.ROLE);
    if (role === Role.ADMIN) {
      this.isAdmin.set(true);
    }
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

  updateTypeSoundFilter($event: any) {
    this.soundTypeFilter.set($event);
    this.filterSounds();
  }

  filterSounds() {
    const textValue = this.soundFilterForm.get('textValue')?.value;
    if (this.soundTypeFilter() === SoundType.JINGLE) {
      this.displaySounds.set([...this.allSounds()].filter((sound) => sound.toRepeat === false));
    } else {
      if (this.soundTypeFilter() === SoundType.AMBIANCE) {
        this.displaySounds.set([...this.allSounds()].filter((sound) => sound.toRepeat === true));
      } else {
        this.displaySounds.set([...this.allSounds()]);
      }
    }

    this.displaySounds.set(
      [...this.displaySounds()].filter(
        (sound) =>
          textValue.length < 3 ||
          sound.nom.toLowerCase().includes(textValue) ||
          sound.tags.some((tag) => tag.includes(textValue)),
      ),
    );
  }

  openAddSoundDialog() {
    const dialogRef = this.openAddSoundDialogRef.open(AjoutSoundDialogComponent, {
      data: {
        isAdmin: this.isAdmin(),
      },
      width: '75vw',
      disableClose: true,
    });

    dialogRef
      .afterClosed()
      .pipe(
        tap((soundUpdated) => {
          if (soundUpdated) {
            this.allSounds.set(soundUpdated);
            this.filterSounds();
          }
        }),
      )
      .subscribe();
  }

  goToAdminPage() {
    this.router.navigate(['admin']);
  }

  @HostListener('window:resize')
  onResize() {
    this.computeNbColumns(window.innerWidth);
    this.computeIsPortrait(window.innerWidth);
  }

  computeNbColumns(width: number) {
    if (width > 1500) {
      this.nbCols.set(8);
    } else this.nbCols.set(Math.max(8 - (1500 - width) / 200, 3));
  }

  computeIsPortrait(width: number) {
    this.isPortrait.set(width < 750);
  }
}
