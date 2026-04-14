# Complete Authentication Flow

## Overview

This document provides a comprehensive view of the entire authentication system, showing how all authentication flows connect and interact. It serves as a reference for understanding the complete user journey from initial access to authenticated sessions.

## Complete Authentication Flow Diagram

```mermaid
flowchart TD
    A[User Visit] --> B{Has Session?}
    B -->|No| C[Show Login Page]
    B -->|Yes| D{Session Valid?}
    D -->|No| C
    D -->|Yes| E{Email Verified?}
    E -->|No| F[Email Verification]
    E -->|Yes| G{2FA Enabled?}
    G -->|No| H[2FA Setup Required]
    G -->|Yes| I{2FA Verified?}
    I -->|No| J[2FA Verification]
    I -->|Yes| K[Dashboard Access]
    
    C --> L[Authentication Methods]
    L --> M[Email/Password]
    L --> N[Social Login]
    L --> O[Passkey]
    L --> P[Register New Account]
    
    M --> Q{Credentials Valid?}
    N --> R{OAuth Success?}
    O --> S{Passkey Valid?}
    P --> T{Registration Valid?}
    
    Q -->|No| U[Show Login Error]
    Q -->|Yes| V{Email Verified?}
    R -->|No| U
    R -->|Yes| W{Email Verified?}
    S -->|No| U
    S -->|Yes| X{Email Verified?}
    T -->|No| Y[Show Registration Error]
    T -->|Yes| Z[Send Verification Email]
    
    V -->|No| F
    V -->|Yes| AA{2FA Enabled?}
    W -->|No| F
    W -->|Yes| AA
    X -->|No| F
    X -->|Yes| AA
    
    AA -->|No| H
    AA -->|Yes| J
    
    F --> BB[Enter OTP]
    BB --> CC{OTP Valid?}
    CC -->|No| DD[Show OTP Error]
    CC -->|Yes| EE[Mark Email Verified]
    EE --> AA
    
    H --> FF[Generate QR Code]
    FF --> GG[Show 2FA Setup]
    GG --> HH[Enter TOTP]
    HH --> II{TOTP Valid?}
    II -->|No| JJ[Show TOTP Error]
    II -->|Yes| KK[Enable 2FA]
    KK --> LL[Show Backup Codes]
    LL --> MM[Confirm Backup Codes]
    MM --> K
    
    J --> NN[Enter TOTP/Backup]
    NN --> OO{Code Valid?}
    OO -->|No| PP[Show 2FA Error]
    OO -->|Yes| QQ[Create Session]
    QQ --> K
    
    U --> L
    Y --> P
    DD --> BB
    JJ --> HH
    PP --> NN
    
    Z --> BB
    
    K --> RR[Session Active]
    RR --> SS[Auto-refresh Every Hour]
    SS --> TT{Session Expired?}
    TT -->|No| RR
    TT -->|Yes| UU[Session Expired]
    UU --> C
```

## Authentication State Machine

```mermaid
stateDiagram-v2
    [*] --> Anonymous
    Anonymous --> Registration: Click Register
    Anonymous --> Login: Click Login
    Anonymous --> SocialLogin: Click Social
    
    Registration --> EmailVerification: Submit Form
    EmailVerification --> Login: Verify Email
    EmailVerification --> EmailVerification: Invalid OTP
    
    Login --> TwoFactorSetup: Valid Login, No 2FA
    Login --> TwoFactorVerify: Valid Login, Has 2FA
    Login --> Login: Invalid Credentials
    
    SocialLogin --> EmailVerification: New User
    SocialLogin --> TwoFactorSetup: Existing User, No 2FA
    SocialLogin --> TwoFactorVerify: Existing User, Has 2FA
    SocialLogin --> Login: OAuth Error
    
    TwoFactorSetup --> BackupCodes: Verify TOTP
    TwoFactorSetup --> TwoFactorSetup: Invalid TOTP
    BackupCodes --> Authenticated: Confirm Backup Codes
    
    TwoFactorVerify --> Authenticated: Valid Code
    TwoFactorVerify --> TwoFactorVerify: Invalid Code
    
    Authenticated --> SessionActive: Create Session
    SessionActive --> SessionActive: Refresh Session
    SessionActive --> Anonymous: Session Expired
    SessionActive --> Anonymous: Logout
    
    Authenticated --> PasswordReset: Request Reset
    PasswordReset --> Login: Reset Complete
```

## User Journey Map

### New User Registration Journey

```mermaid
journey
    title New User Registration Journey
    section Registration
      Visit Website: 5: User
      Click Register: 5: User
      Fill Registration Form: 4: User
      Submit Registration: 4: User
      Receive Verification Email: 3: User, System
      Enter OTP Code: 4: User
      Email Verified: 5: User, System
      Setup 2FA: 3: User
      Scan QR Code: 4: User, System
      Enter TOTP: 4: User
      2FA Enabled: 5: User, System
      Access Dashboard: 5: User
```

### Returning User Login Journey

```mermaid
journey
    title Returning User Login Journey
    section Login
      Visit Website: 5: User
      Enter Credentials: 4: User
      Submit Login: 4: User
      Enter 2FA Code: 3: User
      Access Dashboard: 5: User, System
```

## Security Flow Integration

```mermaid
graph TB
    subgraph "Security Layers"
        A[Rate Limiting]
        B[Input Validation]
        C[Password Security]
        D[Session Security]
        E[2FA Protection]
        F[CSRF Protection]
    end
    
    subgraph "Authentication Flows"
        G[Registration]
        H[Login]
        I[Social Auth]
        J[2FA Setup]
        K[2FA Verify]
        L[Password Reset]
    end
    
    subgraph "Monitoring"
        M[Security Events]
        N[Failed Attempts]
        O[Anomaly Detection]
        P[Alert System]
    end
    
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
    A --> L
    
    B --> G
    B --> H
    B --> I
    
    C --> G
    C --> H
    C --> L
    
    D --> H
    D --> I
    D --> J
    D --> K
    
    E --> H
    E --> I
    E --> J
    E --> K
    
    F --> H
    F --> I
    F --> J
    F --> K
    
    G --> M
    H --> N
    I --> N
    J --> O
    K --> O
    L --> M
    
    M --> P
    N --> P
    O --> P
```

## Database Flow Overview

```mermaid
flowchart LR
    subgraph "User Data"
        A[User Table]
        B[Session Table]
        C[Account Table]
        D[TwoFactor Table]
        E[Verification Table]
        F[Passkey Table]
    end
    
    subgraph "Operations"
        G[Create User]
        H[Create Session]
        I[Link Account]
        J[Enable 2FA]
        K[Send Verification]
        L[Register Passkey]
    end
    
    subgraph "Queries"
        M[Find User]
        N[Validate Session]
        O[Check Social Link]
        P[Verify 2FA]
        Q[Validate OTP]
        R[Authenticate Passkey]
    end
    
    G --> A
    H --> B
    I --> C
    J --> D
    K --> E
    L --> F
    
    M --> A
    N --> B
    O --> C
    P --> D
    Q --> E
    R --> F
```

## API Endpoint Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Router
    participant A as Auth API
    participant D as Database
    participant E as External Services

    Note over C,E: Complete API Flow
    C->>R: Request
    R->>A: Route to handler
    A->>A: Validate request
    A->>D: Query/Update data
    D-->>A: Data response
    A->>E: External API call (optional)
    E-->>A: External response
    A->>A: Process response
    A-->>R: API response
    R-->>C: HTTP response
```

## Error Handling Flow

```mermaid
flowchart TD
    A[API Request] --> B{Request Valid?}
    B -->|No| C[400 Bad Request]
    B -->|Yes| D{User Authenticated?}
    D -->|No| E[401 Unauthorized]
    D -->|Yes| F{User Authorized?}
    F -->|No| G[403 Forbidden]
    F -->|Yes| H{Rate Limit OK?}
    H -->|No| I[429 Too Many Requests]
    H -->|Yes| J{Business Logic Valid?}
    J -->|No| K[422 Unprocessable Entity]
    J -->|Yes| L[Process Request]
    L --> M{Success?}
    M -->|No| N[500 Internal Server Error]
    M -->|Yes| O[200 OK Response]
    
    C --> P[Log Validation Error]
    E --> Q[Log Auth Error]
    G --> R[Log Authorization Error]
    I --> S[Log Rate Limit]
    K --> T[Log Business Error]
    N --> U[Log System Error]
```

## Performance Flow Analysis

```mermaid
gantt
    title Authentication Flow Performance
    dateFormat X
    axisFormat %s
    
    section Registration
    Form Validation   :0, 100
    Database Check    :100, 200
    Password Hash     :200, 500
    Email Send        :500, 1000
    Response          :1000, 1100
    
    section Login
    Credential Check  :0, 200
    Password Verify   :200, 400
    Session Create    :400, 600
    Response          :600, 700
    
    section 2FA
    TOTP Verify       :0, 100
    Database Update   :100, 200
    Response          :200, 300
```

## Security Event Flow

```mermaid
flowchart TD
    A[Security Event] --> B{Event Type}
    
    B -->|Login Attempt| C[Log Attempt]
    B -->|Failed Login| D[Increment Counter]
    B -->|2FA Enable| E[Log Enablement]
    B -->|Password Reset| F[Log Reset Request]
    B -->|Suspicious Activity| G[Trigger Alert]
    
    C --> H[Update Metrics]
    D --> I{Threshold Reached?}
    E --> H
    F --> H
    G --> J[Send Notification]
    
    I -->|Yes| K[Lock Account]
    I -->|No| L[Continue Monitoring]
    
    H --> M[Dashboard Update]
    J --> M
    K --> M
    L --> M
```

## Integration Points

```mermaid
graph TB
    subgraph "Frontend"
        A[React Components]
        B[Auth Client]
        C[State Management]
    end
    
    subgraph "Backend"
        D[Next.js API]
        E[Better Auth]
        F[Custom Middleware]
    end
    
    subgraph "External Services"
        G[Email Service]
        H[OAuth Providers]
        I[HaveIBeenPwned]
    end
    
    subgraph "Database"
        J[MySQL]
        K[Redis Cache]
    end
    
    A --> B
    B --> D
    D --> E
    E --> F
    F --> J
    E --> K
    E --> G
    E --> H
    E --> I
```

## Monitoring and Analytics Flow

```mermaid
flowchart LR
    A[User Actions] --> B[Event Collection]
    B --> C[Real-time Processing]
    C --> D[Security Monitoring]
    C --> E[Performance Metrics]
    C --> F[User Analytics]
    
    D --> G[Alert System]
    E --> H[Performance Dashboard]
    F --> I[User Behavior Analysis]
    
    G --> J[Security Team]
    H --> K[DevOps Team]
    I --> L[Product Team]
```

## Configuration Flow

```mermaid
flowchart TD
    A[Environment Variables] --> B{Development?}
    B -->|Yes| C[Dev Configuration]
    B -->|No| D[Production Configuration]
    
    C --> E[Rate Limiting Disabled]
    C --> F[Debug Logging Enabled]
    C --> G[Local Database]
    
    D --> H[Rate Limiting Enabled]
    D --> I[Secure Logging]
    D --> J[Production Database]
    D --> K[SSL Required]
    
    E --> L[Better Auth Config]
    F --> L
    G --> L
    H --> L
    I --> L
    J --> L
    K --> L
    
    L --> M[Authentication System]
```

## Deployment Flow

```mermaid
flowchart TD
    A[Code Repository] --> B[CI/CD Pipeline]
    B --> C[Build Application]
    C --> D[Run Tests]
    D --> E{Tests Pass?}
    E -->|No| F[Notify Developers]
    E -->|Yes| G[Security Scan]
    G --> H{Security OK?}
    H -->|No| F
    H -->|Yes| I[Deploy to Staging]
    I --> J[Integration Tests]
    J --> K{Tests Pass?}
    K -->|No| F
    K -->|Yes| L[Deploy to Production]
    L --> M[Health Checks]
    M --> N{Healthy?}
    N -->|No| O[Rollback Deployment]
    N -->|Yes| P[Monitor Performance]
    F --> A
    O --> A
```

## Key Performance Indicators

### Authentication Metrics

| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| Registration Success Rate | >95% | - | Monitoring |
| Login Success Rate | >98% | - | Monitoring |
| 2FA Adoption Rate | >80% | - | Monitoring |
| Email Verification Rate | >90% | - | Monitoring |
| Password Reset Success Rate | >95% | - | Monitoring |

### Security Metrics

| Metric | Threshold | Current | Status |
|--------|-----------|---------|--------|
| Failed Login Rate | <5% | - | Monitoring |
| Account Lockout Rate | <1% | - | Monitoring |
| Suspicious Activity | <0.1% | - | Monitoring |
| Session Hijacking | 0% | - | Monitoring |

### Performance Metrics

| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| Login Response Time | <500ms | - | Monitoring |
| Registration Time | <1s | - | Monitoring |
| 2FA Verification Time | <300ms | - | Monitoring |
| Email Delivery Time | <10s | - | Monitoring |

## Related Documentation

- [Authentication Overview](./authentication-overview.md) - System architecture
- [Registration Flow](./registration-flow.md) - User registration process
- [Login Flow](./login-flow.md) - Authentication process
- [2FA Setup Flow](./2fa-setup-flow.md) - Two-factor setup
- [2FA Verification Flow](./2fa-verification-flow.md) - Two-factor verification
- [Email Verification Flow](./email-verification-flow.md) - Email verification
- [Password Reset Flow](./password-reset-flow.md) - Account recovery
- [Social Authentication Flow](./social-auth-flow.md) - OAuth social login
- [Session Management Flow](./session-management-flow.md) - Session lifecycle
- [Security Flows](./security-flows.md) - Security measures
- [Database Schema](./database-schema.md) - Data structure
