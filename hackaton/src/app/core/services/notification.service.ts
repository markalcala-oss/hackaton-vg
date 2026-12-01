import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
  details: string[];
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messagesSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly messages$ = this.messagesSubject.asObservable();
  private nextId = 0;

  success(message: string): void {
    this.add('success', message, []);
  }

  error(message: string, details: string[] = []): void {
    this.add('error', message, details);
  }

  dismiss(id: number): void {
    this.messagesSubject.next(this.messagesSubject.value.filter((message) => message.id !== id));
  }

  private add(type: ToastMessage['type'], message: string, details: string[]): void {
    const id = ++this.nextId;
    this.messagesSubject.next([...this.messagesSubject.value, { id, type, message, details }]);
    setTimeout(() => this.dismiss(id), 7000);
  }
}
