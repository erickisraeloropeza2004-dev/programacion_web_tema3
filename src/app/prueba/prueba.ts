import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-prueba',
  imports: [FormsModule],
  templateUrl: './prueba.html',
  styleUrl: './prueba.css',
})
export class Prueba {
   nombre = "Erick"

  boton = "ENVIAR INFORMACIÓN"

  imagen = "Cristiano.jpg"
  ancho = 200
  alto = 200

  color = "blue"

mostrar = false;

  alumnos = ['Erick', 'Juan', 'Pedro', 'Maria', 'Jose']

  activar = true

  guardar = true;

  contenido = ""

  actualizar(event: Event){
    const input = event.target as HTMLInputElement
    this.contenido = input.value
    console.log(this.contenido) 
  }

  nuevo = " "
  agregarNuevo(){
    this.alumnos.push(this.nuevo)
    this.nuevo = " "
  }

  saludar(){
    alert("HOLA " + this.nombre)
  }

  cambiarTextoBoton(){
    if (this.boton == "ENVIAR INFORMACIÓN")
      this.boton = "CANCELAR"
    else 
      this.boton = "ENVIAR INFORMACIÓN"
  }

  aumentar(){
    this.ancho += 10
    this.alto += 10
  }

  reducir(){
    this.alto -= 10
    this.ancho -= 10
  }
}
