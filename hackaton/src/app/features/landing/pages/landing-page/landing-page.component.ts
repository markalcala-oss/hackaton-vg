import { Component } from '@angular/core';

@Component({
  selector: 'app-landing-page',
  standalone: false,
  template: `
    <section class="page landing">
      <div class="hero">
        <span class="eyebrow">Panel de control</span>
        <h1>El taller, en un solo lugar.</h1>
        <p class="subtitle">Gestiona clientes, vehículos, inventario y órdenes de mantenimiento con el historial completo de cada vehículo.</p>
      </div>
      <div class="card-grid">
        <a class="shortcut-card" routerLink="/customers">
          <span class="eyebrow">Propietarios</span><h2>Clientes <span aria-hidden="true">→</span></h2>
          <p>Administra sus datos y vincula cada propietario con sus vehículos.</p>
        </a>
        <a class="shortcut-card" routerLink="/vehicles">
          <span class="eyebrow">Registro automotor</span><h2>Vehículos <span aria-hidden="true">→</span></h2>
          <p>Consulta placas, modelos y propietarios para organizar el servicio.</p>
        </a>
        <a class="shortcut-card" routerLink="/catalog">
          <span class="eyebrow">Inventario</span><h2>Repuestos y servicios <span aria-hidden="true">→</span></h2>
          <p>Controla los costos, existencias y alertas de stock bajo.</p>
        </a>
        <a class="shortcut-card" routerLink="/orders">
          <span class="eyebrow">Mantenimiento</span><h2>Órdenes e historial <span aria-hidden="true">→</span></h2>
          <p>Registra trabajos, gestiona detalles y consulta la cronología de cada vehículo.</p>
        </a>
        <a class="shortcut-card" routerLink="/files">
          <span class="eyebrow">Datos</span><h2>Importar y exportar <span aria-hidden="true">→</span></h2>
          <p>Carga clientes, vehículos y catálogo; descarga reportes en PDF o Excel.</p>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .hero { max-width: 760px; margin: 30px 0 44px; }
    .hero h1 { max-width: 720px; margin: 12px 0 14px; font-size: clamp(2.4rem, 5vw, 4rem); line-height: 1.05; }
    .hero .subtitle { max-width: 620px; font-size: 1.08rem; }
    .shortcut-card h2 span { float: right; color: var(--color-primary); }
    .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  `],
})
export class LandingPageComponent {}
