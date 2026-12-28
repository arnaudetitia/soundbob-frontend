import { Component } from '@angular/core';
import { BoutonRetourComponent } from './bouton-retour/bouton-retour.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-page',
  imports: [BoutonRetourComponent, MatIconModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent {}
