import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import moment from 'moment';
import { tap, catchError, of } from 'rxjs';
import { AdminService } from '../../services/admin.service';
import { LocalStorageKeys } from '../../model/enum/local-storage-keys.enum';
import { Router } from '@angular/router';
import { HealthStore } from '../../stores/health.store';

@Component({
  selector: 'app-login-page.component',
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent implements OnInit {
  roleMdpForm: FormGroup;

  backendAwake = signal<boolean>(false);

  error = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private healthStore: HealthStore,
    private router: Router,
  ) {
    this.roleMdpForm = this.fb.group({
      roleMdp: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.healthStore.backendAwake$
      .pipe(
        tap((isAwake) => {
          this.backendAwake.set(isAwake);
        }),
      )
      .subscribe();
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
