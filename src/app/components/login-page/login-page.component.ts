import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import moment from 'moment';
import { tap, catchError, of } from 'rxjs';
import { AdminService } from '../../services/admin.service';
import { LocalStorageKeys } from '../../model/enum/local-storage-keys.enum';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-page.component',
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  roleMdpForm: FormGroup;

  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private router: Router,
  ) {
    this.roleMdpForm = this.fb.group({
      roleMdp: ['', Validators.required],
    });
  }

  goToHomepage() {
    const formMdp = this.roleMdpForm.get('roleMdp')?.value || '';
    this.error.set(null);
    this.adminService
      .checkRole(formMdp)
      .pipe(
        tap((reponse) => {
          localStorage.setItem(LocalStorageKeys.ROLE, reponse.role);
          localStorage.setItem(
            LocalStorageKeys.EXPIRATION_DATE,
            moment().add(1, 'day').startOf('day').toISOString(),
          );
          this.router.navigate(['']);
        }),
        catchError((error) => {
          this.error.set(error.error.error);
          return of();
        }),
      )
      .subscribe();
  }
}
