import { Component, Input } from '@angular/core';
import { RecordStatus } from '../../../core/models/record-status.type';

@Component({
  selector: 'app-status-badge',
  standalone: false,
  template: '<span class="badge" [class.active]="status === \'A\'">{{ status === \'A\' ? \'Activo\' : \'Inactivo\' }}</span>',
  styles: [`
    .badge { display: inline-flex; padding: 5px 9px; color: #667085; background: #f2f4f7; border-radius: 999px; font-size: .75rem; font-weight: 750; }
    .badge.active { color: #16794b; background: #e8f7ef; }
  `],
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: RecordStatus;
}
