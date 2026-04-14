# Authentication System Overview

## Introduction

The Vault Manager authentication system is a comprehensive, enterprise-grade authentication solution built with Better Auth, providing secure user management with multiple authentication methods and advanced security features.

## System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React Components]
        AuthClient[Auth Client]
    end
    
    subgraph "API Layer"
        AuthAPI[Better Auth API]
        ServerAPI[Custom API Endpoints]
    end
    
    subgraph "Security Layer"
        RateLimit[Rate Limiting]
        CSRF[CSRF Protection]
        SessionMgmt[Session Management]
    end
    
    subgraph "Data Layer"
        MySQL[(MySQL Database)]
        Cache[Session Cache]
    end
    
    subgraph "External Services"
        Email[Email Service]
        Social[OAuth Providers]
        2FA[2FA Services]
    end
    
    UI --> AuthClient
    AuthClient --> AuthAPI
    AuthAPI --> RateLimit
    AuthAPI --> CSRF
    AuthAPI --> SessionMgmt
    AuthAPI --> ServerAPI
    ServerAPI --> MySQL
    SessionMgmt --> Cache
    AuthAPI --> Email
    AuthAPI --> Social
    AuthAPI --> 2FA
```

## Core Components

### 1. Authentication Methods

- **Email & Password**: Traditional authentication with secure password hashing
- **Social Login**: OAuth integration with Google, GitHub, and GitLab
- **Passkey**: Passwordless authentication using WebAuthn
- **Two-Factor Authentication**: TOTP-based 2FA with backup codes

### 2. Security Features

- **Rate Limiting**: Protection against brute force attacks
- **Session Security**: HTTP-only cookies with secure flags
- **CSRF Protection**: Built-in cross-site request forgery protection
- **Email Verification**: OTP-based email verification
- **Password Security**: HaveIBeenPwned integration

### 3. User Management

- **User Profiles**: Comprehensive user data management
- **Role-Based Access**: Admin and user roles
- **Account Recovery**: Secure password reset flows
- **Session Tracking**: IP and user agent tracking

## Authentication Flow Summary

```mermaid
flowchart TD
    A[User Access] --> B{Session Exists?}
    B -->|No| C[Redirect to Login]
    B -->|Yes| D{Session Valid?}
    D -->|No| C
    D -->|Yes| E{Email Verified?}
    E -->|No| F[Email Verification]
    E -->|Yes| G{2FA Required?}
    G -->|No| H[Grant Access]
    G -->|Yes| I{2FA Verified?}
    I -->|No| J[2FA Verification]
    I -->|Yes| H
    
    C --> K[Authentication Method]
    K --> L[Email/Password]
    K --> M[Social Login]
    K --> N[Passkey]
    
    L --> O{Credentials Valid?}
    M --> P{OAuth Success?}
    N --> Q{Passkey Valid?}
    
    O -->|Yes| R{2FA Enabled?}
    P -->|Yes| R
    Q -->|Yes| R
    
    R -->|No| S[Require 2FA Setup]
    R -->|Yes| J
    
    S --> T[2FA Setup Flow]
    J --> U[2FA Verification]
    T --> H
    U --> H
    
    F --> V[OTP Verification]
    V --> E
```

## Key Features Explained

### Multi-Factor Authentication (MFA)

The system implements TOTP-based 2FA with:
- QR code generation for easy setup
- 30-second time windows
- 10 backup codes for recovery
- Trusted device options

### Social Authentication

OAuth integration supports:
- **Google**: Full profile access
- **GitHub**: Repository and profile data
- **GitLab**: Project and user information

### Session Management

Advanced session handling:
- 7-day session expiration
- 1-hour session refresh intervals
- HTTP-only, secure cookies
- IP and user agent tracking

### Security Measures

Comprehensive security implementation:
- Rate limiting with configurable windows
- Password breach detection
- CSRF token validation
- Secure password hashing

## Database Schema Overview

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        boolean emailVerified
        string username UK
        boolean twoFactorEnabled
        string role
        boolean banned
        timestamp createdAt
        timestamp updatedAt
    }
    
    SESSION {
        string id PK
        string userId FK
        string token UK
        timestamp expiresAt
        string ipAddress
        string userAgent
        timestamp createdAt
    }
    
    ACCOUNT {
        string id PK
        string userId FK
        string providerId
        string accountId
        string accessToken
        string refreshToken
        timestamp createdAt
    }
    
    TWO_FACTOR {
        string id PK
        string userId FK
        string secret
        string backupCodes
        timestamp createdAt
    }
    
    VERIFICATION {
        string id PK
        string identifier
        string value
        timestamp expiresAt
        timestamp createdAt
    }
    
    USER ||--o{ SESSION : has
    USER ||--o{ ACCOUNT : has
    USER ||--o{ TWO_FACTOR : has
    USER ||--o{ VERIFICATION : uses
```

## Configuration Options

### Better Auth Configuration

Key configuration options in `src/lib/auth.js`:

```javascript
{
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60,        // 1 hour
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5          // 5 minutes
    }
  },
  rateLimit: {
    enabled: false,           // Enable in production
    window: 10,               // 10 seconds
    max: 100                  // 100 requests
  },
  twoFactor: {
    issuer: "Vault Manager",
    totpOptions: { period: 30, digits: 6 }
  }
}
```

## Security Best Practices

### Production Deployment

1. **Enable Rate Limiting**: Set `rateLimit.enabled: true`
2. **Secure Cookies**: Ensure HTTPS in production
3. **Environment Variables**: Use secure secret management
4. **Database Security**: Use SSL connections
5. **Monitoring**: Implement logging and monitoring

### Password Security

- Minimum 8 characters
- HaveIBeenPwned integration
- Secure bcrypt hashing
- Password strength requirements

### Session Security

- HTTP-only cookies
- Secure flag in production
- SameSite attribute
- Regular session rotation

## Next Steps

Explore specific authentication flows:

- [Registration Flow](./registration-flow.md) - User onboarding process
- [Login Flow](./login-flow.md) - Authentication process
- [2FA Setup Flow](./2fa-setup-flow.md) - Two-factor setup
- [Email Verification Flow](./email-verification-flow.md) - Email verification
- [Password Reset Flow](./password-reset-flow.md) - Account recovery
