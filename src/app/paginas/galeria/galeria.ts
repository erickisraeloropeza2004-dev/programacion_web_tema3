import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-galeria',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './galeria.html',
  styleUrl: './galeria.css'
})
export class Galeria {
  readonly imagenes = [
    {
      titulo: 'Paisaje de montaña',
      url: 'https://picsum.photos/seed/montana/600/400'
    },
    {
      titulo: 'Lago al atardecer',
      url: 'https://picsum.photos/seed/lago/600/400'
    },
    {
      titulo: 'Ciudad nocturna',
      url: 'https://picsum.photos/seed/ciudad/600/400'
    },
    {
      titulo: 'Bosque verde',
      url: 'https://picsum.photos/seed/bosque/600/400'
    },
    {
      titulo: 'Playa y sol',
      url: 'https://picsum.photos/seed/playa/600/400'
    },
    {
      titulo: 'Ruta con luz',
      url: 'https://picsum.photos/seed/ruta/600/400'
    }
  ];
}
