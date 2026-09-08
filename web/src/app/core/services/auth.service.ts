import { computed, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthenticatedUserModel } from '../models/authenticated-user.model';
import { LoginRequest } from '../models/login-request.model';
import { RegisterRequest } from '../models/register-request.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = environment.apiBaseUrl;

  private readonly currentUserSignal =
    signal<AuthenticatedUserModel | null>(null);

  readonly currentUser =
    this.currentUserSignal.asReadonly();

  readonly isAuthenticated = computed(
    () => this.currentUser() !== null
  );

  readonly isAdmin = computed(
    () => this.currentUser()?.role === 'ADMIN'
  );

  readonly isResponsable = computed(
    () => this.currentUser()?.role === 'STAFF'
  );

  readonly canManageClub = computed(() => {
    const role = this.currentUser()?.role;

    return role === 'ADMIN' ||
           role === 'STAFF';
  });

  constructor(
    private readonly http: HttpClient
  ) {}

  login(
    request: LoginRequest
  ): Observable<AuthenticatedUserModel> {

    return this.http.post<void>(
      `${this.apiUrl}/auth/login`,
      request,
      { withCredentials: true }
    ).pipe(
      switchMap(() => this.getCurrentUser())
    );
  }

  register(
    request: RegisterRequest
  ): Observable<void> {

    return this.http.post<void>(
      `${this.apiUrl}/users`,
      request,
      { withCredentials: true }
    );
  }

  getCurrentUser(): Observable<AuthenticatedUserModel> {

    return this.http.get<AuthenticatedUserModel>(
      `${this.apiUrl}/auth/me`,
      { withCredentials: true }
    ).pipe(
      tap(user => {
        this.currentUserSignal.set(user);
      })
    );
  }

  loadCurrentUser():
    Observable<AuthenticatedUserModel | null> {

    return this.getCurrentUser().pipe(
      catchError(() => {
        this.currentUserSignal.set(null);
        return of(null);
      })
    );
  }

  logout(): Observable<void> {

    return this.http.post<void>(
      `${this.apiUrl}/auth/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      tap(() => {
        this.currentUserSignal.set(null);
      })
    );
  }
}