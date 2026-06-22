import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('stores tokens after successful login', () => {
    service.login({ email: 'user@test.com', password: 'SecurePass123' }).subscribe();

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.body.email).toBe('user@test.com');
    req.flush({
      success: true,
      data: {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        tokenType: 'Bearer',
        expiresIn: 3600,
        userId: '123',
        email: 'user@test.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'CANDIDATE'
      }
    });

    expect(service.getToken()).toBe('access-token');
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()?.email).toBe('user@test.com');
  });
});
