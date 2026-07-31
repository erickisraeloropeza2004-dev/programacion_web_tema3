import { Component, inject, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToolbarModule } from 'primeng/toolbar';
import { FavoritosServicio } from '../../servicios/favoritos';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-barra-navegacion',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    ButtonModule,
    ToolbarModule
  ],
  templateUrl: './barra-navegacion.html',
  styleUrl: './barra-navegacion.css'
})
export class BarraNavegacion implements OnDestroy {
  private readonly favoritosServicio = inject(FavoritosServicio);
  contador = 0;
  private sub: Subscription;

  constructor() {
    this.contador = this.favoritosServicio.total();
    this.sub = this.favoritosServicio.cambios$.subscribe((n) => (this.contador = n));
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}