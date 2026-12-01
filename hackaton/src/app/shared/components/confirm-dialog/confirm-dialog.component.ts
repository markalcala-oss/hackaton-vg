import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  template: `
    <div class="modal-backdrop" *ngIf="open" role="presentation" (click)="cancel.emit()">
      <section class="modal confirm-modal" role="dialog" aria-modal="true" [attr.aria-label]="title" (click)="$event.stopPropagation()">
        <h2>{{ title }}</h2>
        <p class="subtitle">{{ message }}</p>
        <div class="form-actions">
          <button type="button" class="button button-secondary" (click)="cancel.emit()">Cancelar</button>
          <button type="button" class="button" [class.button-danger]="danger" [class.button-primary]="!danger" (click)="confirmed.emit()">{{ confirmLabel }}</button>
        </div>
      </section>
    </div>
  `,
  styles: [`.confirm-modal { width: min(440px, 100%); }`],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirmar acción';
  @Input() message = '¿Deseas continuar?';
  @Input() confirmLabel = 'Confirmar';
  @Input() danger = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
