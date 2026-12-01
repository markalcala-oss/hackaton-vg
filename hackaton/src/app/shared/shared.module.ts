import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { ToastNotificationComponent } from './components/toast-notification/toast-notification.component';

@NgModule({
  declarations: [StatusBadgeComponent, ConfirmDialogComponent, ToastNotificationComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    ToastNotificationComponent,
  ],
})
export class SharedModule {}
