import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Producto } from '../modelos/producto';

@Injectable({
  providedIn: 'root'
})
export class FavoritosServicio {
  private favoritos: Producto[] = [];

  private cambiosSubject = new BehaviorSubject<number>(0);
  cambios$ = this.cambiosSubject.asObservable();

  private emitirCambio() {
    this.cambiosSubject.next(this.total());
  }

  agregar(producto: Producto): boolean {
    if (this.favoritos.some((p) => p.id === producto.id)) {
      return false;
    }
    this.favoritos.push(producto);
    this.emitirCambio();
    return true;
  }

  eliminar(productoId: number): boolean {
    const idx = this.favoritos.findIndex((p) => p.id === productoId);
    if (idx === -1) return false;
    this.favoritos.splice(idx, 1);
    this.emitirCambio();
    return true;
  }

  obtenerTodos(): Producto[] {
    return [...this.favoritos];
  }

  esFavorito(productoId: number): boolean {
    return this.favoritos.some((p) => p.id === productoId);
  }

  total(): number {
    return this.favoritos.length;
  }
}
