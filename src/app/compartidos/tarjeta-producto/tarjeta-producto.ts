import { Component, input, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { Producto } from '../../modelos/producto';
import { FavoritosServicio } from '../../servicios/favoritos';

@Component({
  selector: 'app-tarjeta-producto',
  standalone: true,
  imports: [RouterLink, ButtonModule, CardModule, TagModule],
  templateUrl: './tarjeta-producto.html',
  styleUrl: './tarjeta-producto.css'
})
export class TarjetaProducto implements OnInit {
  readonly producto = input.required<Producto>();

  @Output() favoritoSeleccionado = new EventEmitter<Producto>();

  isFavorito = false;

  private readonly favoritosServicio = inject(FavoritosServicio);

  ngOnInit(): void {
    this.isFavorito = this.favoritosServicio.esFavorito(this.producto().id);
  }

  agregarAFavoritos(): void {
    const producto = this.producto();
    if (this.favoritosServicio.agregar(producto)) {
      this.isFavorito = true;
      this.favoritoSeleccionado.emit(producto);
    }
  }
}