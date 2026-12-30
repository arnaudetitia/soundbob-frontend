import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogModule,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { SoundVo } from '../../../model/sound.model';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SoundsService } from '../../../services/sounds.services';
import { catchError, of, tap } from 'rxjs';
import { SoundboardPageComponent } from '../soundboard-page.component';

@Component({
  selector: 'app-ajout-sound-dialog.component',
  imports: [
    MatDialogModule,
    MatDialogTitle,
    MatDialogActions,
    MatInputModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatSlideToggleModule,
    ReactiveFormsModule,
  ],
  templateUrl: './ajout-sound-dialog.component.html',
  styleUrl: './ajout-sound-dialog.component.scss',
})
export class AjoutSoundDialogComponent {
  readonly dialogRef = inject(MatDialogRef<SoundboardPageComponent>);

  data = inject<{ isAdmin: boolean }>(MAT_DIALOG_DATA);
  newSoundForm: FormGroup;

  tags = signal<string[]>([]);

  soundFile: File | null = null;
  imageFile: File | null = null;

  readonly separatorKeysCodes = [ENTER, COMMA] as const;

  constructor(
    private formBuilder: FormBuilder,
    private soundService: SoundsService,
  ) {
    this.newSoundForm = this.formBuilder.group({
      nom: new FormControl('', [Validators.required]),
      tags: new FormControl([], []),
      image: new FormControl('', [Validators.required]),
      son: new FormControl('', [Validators.required]),
      toRepeat: new FormControl(false),
    });
  }

  addAlias(event: MatChipInputEvent) {
    const newTag = (event.value || '').trim();

    if (newTag) {
      this.tags.update((tags) => [...tags, newTag]);
    }
    this.newSoundForm.get('tags')?.patchValue(this.tags());

    event.chipInput!.clear();
  }

  removeTag(tag: string) {
    const index = this.tags().indexOf(tag);
    if (index > -1) {
      this.tags.update((tags) => tags.filter((a) => a !== tag));
    }
    this.newSoundForm.get('tags')?.patchValue(this.tags());
  }

  onSoundFileSelected($event: any) {
    const input = $event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const fileName = file.name.replace('.mp3', '');
      this.newSoundForm.patchValue({
        son: fileName,
      });
      this.soundFile = file;
    }
  }

  onImageFileSelected($event: any) {
    const input = $event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.newSoundForm.patchValue({
        image: file.name,
      });
      this.imageFile = file;
    }
  }

  addPendingSound() {
    const pendingSound: SoundVo = {
      nom: this.newSoundForm.get('nom')?.value,
      tags: this.newSoundForm.get('tags')?.value,
      son: this.newSoundForm.get('son')?.value,
      image: this.newSoundForm.get('image')?.value,
      toRepeat: this.newSoundForm.get('toRepeat')?.value,
      isValide: this.data.isAdmin,
    };

    this.soundService
      .addSoundService(pendingSound, this.soundFile, this.imageFile)
      .pipe(
        tap((updatedSounds) => {
          this.dialogRef.close(updatedSounds);
        }),
        catchError((error) => {
          console.log(error);
          return of();
        }),
      )
      .subscribe();

    console.log(pendingSound);
  }
}
