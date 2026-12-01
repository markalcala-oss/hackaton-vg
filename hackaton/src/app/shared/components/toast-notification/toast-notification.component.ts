import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { NotificationService, ToastMessage } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-notification',
  standalone: false,
  template: `
    <section class="toast-stack" aria-live="polite" aria-label="Notificaciones">
      <article *ngFor="let toast of messages$ | async" class="toast" [class.toast-error]="toast.type === 'error'" [class.toast-success]="toast.type === 'success'">
        <div class="toast-copy">
          <strong>{{ toast.message }}</strong>
          <ul *ngIf="toast.details.length"><li *ngFor="let detail of toast.details">{{ detail }}</li></ul>
        </div>
        <button type="button" aria-label="Cerrar notificación" (click)="dismiss(toast.id)">×</button>
      </article>
    </section>
  `,
  styles: [`
    .toast-stack { position: fixed; z-index: 50; top: 18px; right: 18px; display: grid; width: min(420px, calc(100vw - 36px)); gap: 10px; }
    .toast { display: flex; justify-content: space-between; gap: 14px; padding: 14px 16px; background: white; border: 1px solid #d0d5dd; border-left: 4px solid #16794b; border-radius: 11px; box-shadow: 0 12px 30px rgb(16 24 40 / 16%); }
    .toast-error { border-left-color: #c43d4d; }
    .toast-success { border-left-color: #16794b; }
    .toast-copy { overflow-wrap: anywhere; }
    .toast ul { margin: 8px 0 0; padding-left: 18px; color: #667085; font-size: .82rem; }
    button { align-self: flex-start; padding: 0; color: #667085; background: none; border: 0; font-size: 1.3rem; line-height: 1; }
  `],
})
export class ToastNotificationComponent {
  readonly messages$: Observable<ToastMessage[]>;

  constructor(private readonly notifications: NotificationService) {
    this.messages$ = notifications.messages$;
  }

  dismiss(id: number): void {
    this.notifications.dismiss(id);
  }
}
