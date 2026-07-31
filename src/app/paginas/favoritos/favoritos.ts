import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { DialogModule } from 'primeng/dialog';
import { CommonModule } from '@angular/common';
import { FavoritosServicio } from '../../servicios/favoritos';
import { Producto } from '../../modelos/producto';

@Component({
  selector: 'app-favoritos',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, CardModule, TagModule, MessageModule, DialogModule],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css'
})
export class Favoritos {
  private readonly favoritosServicio = inject(FavoritosServicio);

  favoritos: Producto[] = [];

  mostrarDialogo = false;
  productoAEliminar: Producto | null = null;

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.favoritos = this.favoritosServicio.obtenerTodos();
  }

  eliminar(productoId: number): void {
    if (this.favoritosServicio.eliminar(productoId)) {
      this.refresh();
    }
  }

  abrirConfirmacion(producto: Producto): void {
    this.productoAEliminar = producto;
    this.mostrarDialogo = true;
  }

  confirmarEliminar(): void {
    if (!this.productoAEliminar) return;
    this.favoritosServicio.eliminar(this.productoAEliminar.id);
    this.productoAEliminar = null;
    this.mostrarDialogo = false;
    this.refresh();
  }

  cancelarEliminar(): void {
    this.productoAEliminar = null;
    this.mostrarDialogo = false;
  }

  total(): number {
    return this.favoritos.length;
  }
}
