# Vault Manager

A secure, modern authentication system built with Next.js 16, Better Auth, and Drizzle ORM. This application demonstrates enterprise-grade authentication features including multi-factor authentication, social logins, and comprehensive security measures.

## 🚀 Features

### Authentication System
- **Email & Password Authentication** with secure password hashing
- **Social Authentication** (Google, GitHub, GitLab)
- **Two-Factor Authentication (2FA)** with TOTP and backup codes
- **Email Verification** with OTP-based verification
- **Password Reset** functionality
- **Session Management** with automatic refresh
- **Passkey Support** for passwordless authentication

### Security Features
- **Rate Limiting** protection against brute force attacks
- **Have I Been Pwned** integration for password security
- **Secure Session Management** with HTTP-only cookies
- **CSRF Protection** built-in
- **IP Address Tracking** for security monitoring

### UI/UX
- **Modern React Components** with shadcn/ui
- **Dark Mode Support** with system preference detection
- **Responsive Design** for mobile and desktop
- **Toast Notifications** for user feedback
- **Loading States** and error handling

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** with App Router
- **React 19** with React Compiler
- **Tailwind CSS 4** for styling
- **shadcn/ui** component library
- **Lucide React** for icons
- **Sonner** for toast notifications

### Backend & Database
- **Better Auth** for authentication
- **Drizzle ORM** with MySQL2
- **NodeMailer** for email services
- **React Email** for email templates

### Development Tools
- **Biome** for linting and formatting
- **TypeScript** support
- **ESLint** configuration
- **PostCSS** for CSS processing

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.0+ or MariaDB
- Package manager (pnpm recommended)
- SMTP server for email services

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vault_manager
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Setup**
   Create a `.env` file with the following variables:
   ```env
   # Database
   DATABASE_URL="mysql://username:password@localhost:3306/vault_manager"
   
   # Authentication
   BETTER_AUTH_SECRET="your-secret-key"
   BETTER_AUTH_API_KEY="your-api-key"
   
   # Email Configuration
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="587"
   GMAIL_ADDRESS="your-email@gmail.com"
   GMAIL_PASS="your-app-password"
   EMAIL_USER="Vault Manager"
   
   # Social Providers
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   GITHUB_CLIENT_ID="your-github-client-id"
   GITHUB_CLIENT_SECRET="your-github-client-secret"
   GITLAB_CLIENT_ID="your-gitlab-client-id"
   GITLAB_CLIENT_SECRET="your-gitlab-client-secret"
   ```

4. **Database Setup**
   ```bash
   # Push database schema
   pnpm db:push
   
   # Generate auth configuration
   pnpm auth:generate
   ```

5. **Start Development Server**
   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   │   └── auth/          # Auth routes (login, register, etc.)
│   ├── api/               # API routes
│   │   └── auth/         # Better Auth API handler
│   ├── layout.js          # Root layout with providers
│   └── page.js           # Protected home page
├── components/            # React components
│   ├── auth_component/     # Authentication forms
│   ├── ui/               # shadcn/ui components
│   └── session-keepalive.jsx
├── lib/                  # Utility libraries
│   ├── auth.js           # Better Auth configuration
│   ├── auth-client.js     # Client-side auth utilities
│   ├── email.js          # Email service
│   └── routes.js         # Route constants
├── server/               # Server-side utilities
│   └── server_api.js     # API functions
├── schema/               # Database schemas
│   └── auth-schema.js    # Better Auth schema
└── db/                  # Database configuration
    └── index.js          # Drizzle setup
```

## 🔐 Authentication Flow

### Registration
1. User fills registration form with email, username, and password
2. Account is created with `emailVerified: false`
3. Verification OTP is sent to user's email
4. User verifies email to complete registration

### Login
1. User enters email and password
2. System validates credentials
3. If 2FA is enabled, user is redirected to 2FA verification
4. If email is not verified, OTP is resent
5. Successful login redirects to dashboard

### Two-Factor Authentication
1. **Setup**: User scans QR code with authenticator app
2. **Verification**: User enters 6-digit TOTP code
3. **Backup Codes**: 10 one-time backup codes provided
4. **Trust Device**: Option to remember trusted devices

## 🛡️ Security Considerations

### Implemented Security Measures
- **Password Security**: Minimum 8 characters, haveIBeenPwned integration
- **Session Security**: HTTP-only cookies, secure flag in production
- **Rate Limiting**: Configurable limits on authentication attempts
- **Input Validation**: Server-side validation for all inputs
- **CSRF Protection**: Built-in Better Auth protection
- **Email Security**: OTP-based verification with expiration

### Recommended Security Enhancements
- Enable rate limiting in production (`rateLimit.enabled: true`)
- Configure proper CORS headers
- Implement Content Security Policy (CSP)
- Add monitoring and logging for security events
- Regular security audits and dependency updates

## 📝 Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run Biome linter
- `pnpm format` - Format code with Biome
- `pnpm db:push` - Push database schema changes
- `pnpm auth:generate` - Generate Better Auth configuration

## 🔧 Configuration

### Better Auth Configuration
Located in `src/lib/auth.js`:
- Session management with 7-day expiration
- Two-factor authentication with 30-second TOTP
- Social provider integrations
- Email OTP with 8-character codes
- Rate limiting configuration

### Database Schema
Uses Drizzle ORM with MySQL/MariaDB:
- User management with roles and permissions
- Session tracking with IP and user agent
- Account linking for social providers
- Two-factor authentication storage
- Passkey support for passwordless auth

## 🚀 Deployment

### Environment Variables
Ensure all environment variables are set in production:
- Database connection string
- Better Auth secrets
- Email service configuration
- Social provider credentials

### Database
- Use a managed database service (AWS RDS, PlanetScale, etc.)
- Configure connection pooling
- Enable SSL connections
- Set up regular backups

### Security Headers
Configure proper security headers:
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the [documentation](https://better-auth.com)
2. Search existing [issues](https://github.com/better-auth/better-auth)
3. Create a new issue with detailed information

## 🔗 Related Links

- [Better Auth Documentation](https://better-auth.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)

## 2FA Setup Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant APP as Authenticator App

    Note over U,APP: 2FA Setup Process
    U->>F: Navigate to 2FA setup
    F->>A: GET /auth/2fa-setup
    A->>A: Check if user authenticated
    A-->>F: Show setup form
    
    U->>F: Enter password
    F->>A: POST /api/auth/2fa/setup
    A->>DB: Verify user credentials
    DB-->>A: User validated
    A->>A: Generate TOTP secret
    A->>A: Generate 10 backup codes
    A-->>F: Return QR code & backup codes
    F->>U: Show QR code & backup codes
    
    Note over U,APP: User scans QR with authenticator app
    U->>APP: Scan QR code
    APP-->>U: Show 6-digit code
    U->>F: Enter TOTP code
    F->>A: POST /api/auth/2fa/verify
    A->>A: Verify TOTP code
    A->>DB: Enable 2FA for user
    A->>DB: Store backup codes
    A-->>F: 2FA enabled successfully
    F->>U: Show backup codes screen
    U->>F: Confirm backup codes saved
    F->>U: Redirect to dashboard
```

## Password Reset Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant E as Email Service

    Note over U,E: Password Reset Request
    U->>F: Request password reset
    F->>A: POST /api/auth/forgot-password
    A->>DB: Find user by email
    DB-->>A: User found
    A->>A: Generate reset token
    A->>A: Set token expiry (1 hour)
    A->>E: Send reset email
    A-->>F: Success message
    F->>U: Check your email

    Note over U,E: Password Reset Confirmation
    U->>F: Click reset link
    F->>A: GET /auth/reset-password?token=xxx
    A->>A: Validate reset token
    A->>A: Check token expiry
    alt Valid token
        A-->>F: Show reset form
        U->>F: Enter new password
        F->>A: POST /api/auth/reset-password
        A->>A: Validate password strength
        A->>DB: Update password hash
        A->>DB: Clear reset token
        A->>DB: Invalidate all sessions
        A-->>F: Password updated
        F->>U: Redirect to login
    else Invalid/expired token
        A-->>F: Invalid code error
        F->>U: Show error message
    end
```

## Session Management Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database

    Note over U,DB: Session Lifecycle
    U->>F: Login request
    F->>A: Authenticate credentials
    A->>DB: Create session record
    DB-->>A: Session ID
    A-->>F: Set HTTP-only cookie
    F->>U: Login successful

    Note over U,DB: Session Refresh (every hour)
    F->>A: GET /api/auth/session
    A->>DB: Check session validity
    DB-->>A: Session valid
    A->>DB: Update session expiry
    A-->>F: Session refreshed

    Note over U,DB: Session Logout
    U->>F: Logout request
    F->>A: POST /api/auth/logout
    A->>DB: Delete session record
    A->>DB: Clear all session cookies
    A-->>F: Clear cookie
    F->>U: Redirect to login

    Note over U,DB: Session Expiry
    DB->>A: Session expired
    A->>F: Return 401
    F->>U: Redirect to login
```

## 2FA Verification Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant APP as Authenticator App

    Note over U,APP: Login with 2FA
    U->>F: Enter email/password
    F->>A: POST /api/auth/login
    A->>DB: Validate credentials
    DB-->>A: Credentials valid, 2FA enabled
    A-->>F: Redirect to 2FA verification
    
    U->>APP: Open authenticator app
    APP-->>U: Show 6-digit code
    U->>F: Enter TOTP code
    F->>A: POST /api/auth/2fa/verify
    A->>A: Verify TOTP code (30-second window)
    A->>DB: Check backup codes if TOTP fails
    alt TOTP valid
        A->>DB: Create session
        A-->>F: Authentication successful
        F->>U: Redirect to dashboard
    else TOTP invalid, backup code valid
        A->>DB: Mark backup code as used
        A->>DB: Create session
        A-->>F: Authentication successful + warning
        F->>U: Redirect to dashboard + backup warning
    else Both invalid
        A-->>F: Invalid code error
        F->>U: Show error message
    end
```

## Social Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant S as Social Provider
    participant DB as Database

    Note over U,S: Social Login Process
    U->>F: Click social login button
    F->>S: Redirect to OAuth provider
    S->>U: Show consent screen
    U->>S: Authorize application
    S->>F: Redirect with authorization code
    F->>A: Exchange code for tokens
    A->>S: Request access token
    S-->>A: Access token + user info
    A->>DB: Find/create user account
    A->>DB: Link social account
    A->>DB: Create session
    A-->>F: Authentication successful
    F->>U: Redirect to dashboard

    Note over U,S: First-time Social User
    A->>DB: Check if email verified
    alt Email not verified
        A->>A: Send verification email
        A-->>F: Redirect to email verification
        F->>U: Show email verification screen
    else Email verified
        A->>DB: Check 2FA status
        alt 2FA not enabled
            A-->>F: Redirect to 2FA setup
            F->>U: Show 2FA setup screen
        else 2FA enabled
            A-->>F: Redirect to 2FA verification
            F->>U: Show 2FA verification screen
        end
    end
```

## Email Verification Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant E as Email Service

    Note over U,E: Registration with Email Verification
    U->>F: Submit registration form
    F->>A: POST /api/auth/signup
    A->>DB: Create user account (unverified)
    A->>A: Generate 8-digit OTP
    A->>A: Set OTP expiry (5 minutes)
    A->>E: Send verification email
    A-->>F: Registration successful
    F->>U: Redirect to email verification

    Note over U,E: OTP Verification
    U->>F: Enter OTP code
    F->>A: POST /api/auth/verify-email
    A->>A: Validate OTP
    A->>A: Check OTP expiry
    alt Valid OTP
        A->>DB: Mark email as verified
        A-->>F: Email verified
        F->>U: Redirect to login
    else Invalid/expired OTP
        A-->>F: Invalid OTP error
        F->>U: Show error + resend option
    end

    Note over U,E: OTP Resend
    U->>F: Click "Resend OTP"
    F->>A: POST /api/auth/resend-otp
    A->>A: Generate new OTP
    A->>A: Update OTP expiry
    A->>E: Send new verification email
    A-->>F: OTP sent
    F->>U: Show success message
```

## Security Flow Diagrams

### Rate Limiting Protection

```mermaid
flowchart TD
    A[Authentication Request] --> B{Rate Limit Check}
    B -->|Within limits| C[Process Request]
    B -->|Exceeded limits| D[Return 429 Error]
    C --> E[Success/Failure Response]
    D --> F[Log Rate Limit Violation]
    F --> G[Block IP temporarily]
```

### Session Security

```mermaid
flowchart TD
    A[Session Created] --> B[Set HTTP-only Cookie]
    B --> C[Session Valid?]
    C -->|Yes| D[Refresh Session]
    C -->|No| E[Redirect to Login]
    D --> F[Update Expiry Time]
    F --> G[Continue Session]
    E --> H[Clear Cookie]
    H --> I[Require Re-authentication]
```

### Password Security Flow

```mermaid
flowchart TD
    A[User Enters Password] --> B{Password Strength Check}
    B -->|Weak| C[Show Strength Requirements]
    B -->|Strong| D[Check HaveIBeenPwned]
    D -->|Compromised| E[Show Breach Warning]
    D -->|Safe| F[Hash Password]
    F --> G[Store in Database]
    C --> H[User Enters New Password]
    E --> H
    H --> A
```

## Complete Authentication Flow

```mermaid
flowchart TD
    A[User Visit] --> B{Has Session?}
    B -->|No| C[Show Login Page]
    B -->|Yes| D{Session Valid?}
    D -->|No| C
    D -->|Yes| E{Email Verified?}
    E -->|No| F[Email Verification]
    E -->|Yes| G{2FA Enabled?}
    G -->|No| H[2FA Setup]
    G -->|Yes| I{2FA Verified?}
    I -->|No| J[2FA Verification]
    I -->|Yes| K[Dashboard]
    
    C --> L[Login Form]
    L --> M[Email/Password Auth]
    M --> N{Credentials Valid?}
    N -->|No| O[Show Error]
    N -->|Yes| P{2FA Enabled?}
    P -->|No| Q[Create Session]
    P -->|Yes| J
    Q --> R{Email Verified?}
    R -->|No| F
    R -->|Yes| H
    
    F --> S[Enter OTP]
    S --> T{OTP Valid?}
    T -->|No| U[Show Error]
    T -->|Yes| V[Mark Email Verified]
    V --> H
    
    H --> W[Generate QR Code]
    W --> X[Show 2FA Setup]
    X --> Y[Enter TOTP]
    Y --> Z{TOTP Valid?}
    Z -->|No| AA[Show Error]
    Z -->|Yes| BB[Enable 2FA]
    BB --> K
    
    J --> CC[Enter TOTP/Backup]
    CC --> DD{Code Valid?}
    DD -->|No| EE[Show Error]
    DD -->|Yes| FF[Create Session]
    FF --> K
    
    O --> L
    U --> S
    AA --> X
    EE --> CC
```

## Error Handling Flow

```mermaid
flowchart TD
    A[API Request] --> B{Request Valid?}
    B -->|No| C[Return 400 Error]
    B -->|Yes| D{User Authenticated?}
    D -->|No| E[Return 401 Error]
    D -->|Yes| F{User Authorized?}
    F -->|No| G[Return 403 Error]
    F -->|Yes| H{Rate Limit OK?}
    H -->|No| I[Return 429 Error]
    H -->|Yes| J[Process Request]
    J --> K{Success?}
    K -->|No| L[Log Error]
    K -->|Yes| M[Return Success]
    L --> N[Return Error Response]
    C --> O[Log Validation Error]
    E --> P[Log Auth Error]
    G --> Q[Log Authorization Error]
    I --> R[Log Rate Limit]
```

## Database Schema Relationships

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        boolean emailVerified
        string image
        timestamp createdAt
        timestamp updatedAt
        string username UK
        string displayUsername
        boolean twoFactorEnabled
        string role
        boolean banned
        string banReason
        timestamp banExpires
    }
    
    SESSION {
        string id PK
        timestamp expiresAt
        string token UK
        timestamp createdAt
        timestamp updatedAt
        string ipAddress
        string userAgent
        string userId FK
        string impersonatedBy
    }
    
    ACCOUNT {
        string id PK
        string accountId
        string providerId
        string userId FK
        string accessToken
        string refreshToken
        string idToken
        timestamp accessTokenExpiresAt
        timestamp refreshTokenExpiresAt
        string scope
        string password
        timestamp createdAt
        timestamp updatedAt
    }
    
    VERIFICATION {
        string id PK
        string identifier
        string value
        timestamp expiresAt
        timestamp createdAt
        timestamp updatedAt
    }
    
    TWO_FACTOR {
        string id PK
        string secret
        string backupCodes
        string userId FK
    }
    
    PASSKEY {
        string id PK
        string name
        string publicKey
        string userId FK
        string credentialID UK
        int counter
        string deviceType
        boolean backedUp
        string transports
        timestamp createdAt
        string aaguid
    }
    
    JWKS {
        string id PK
        string publicKey
        string privateKey
        timestamp createdAt
        timestamp expiresAt
    }
    
    USER ||--o{ SESSION : "has"
    USER ||--o{ ACCOUNT : "has"
    USER ||--o{ PASSKEY : "has"
    USER ||--o{ TWO_FACTOR : "has"
    SESSION ||--|| USER : "belongs to"
    ACCOUNT ||--|| USER : "belongs to"
    PASSKEY ||--|| USER : "belongs to"
    TWO_FACTOR ||--|| USER : "belongs to"
