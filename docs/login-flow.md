# Login Flow

## Overview

The login flow handles user authentication with support for multiple authentication methods including email/password, social login, and passkey authentication. The flow includes comprehensive security checks and multi-factor authentication support.

## Login Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant S as Social Provider
    participant 2FA as 2FA Service

    Note over U,2FA: Login Process
    U->>F: Enter credentials or click social login
    
    alt Email/Password Login
        U->>F: Submit email and password
        F->>A: POST /api/auth/login
        A->>DB: Find user by email
        DB-->>A: User data
        
        alt User not found
            A-->>F: Invalid credentials error
            F->>U: Show error message
        else User found
            A->>A: Verify password hash
            alt Password invalid
                A-->>F: Invalid credentials error
                F->>U: Show error message
            else Password valid
                A->>DB: Check account status
                alt Account banned
                    A-->>F: Account banned error
                    F->>U: Show banned message
                else Account active
                    A->>DB: Check email verification
                    alt Email not verified
                        A->>A: Send new OTP
                        A-->>F: Email not verified
                        F->>U: Redirect to email verification
                    else Email verified
                        A->>DB: Check 2FA status
                        alt 2FA enabled
                            A-->>F: Require 2FA
                            F->>U: Redirect to 2FA verification
                        else 2FA not enabled
                            A->>DB: Create session
                            A-->>F: Login successful
                            F->>U: Redirect to dashboard
                        end
                    end
                end
            end
        end
        
    else Social Login
        U->>F: Click social provider button
        F->>S: Redirect to OAuth provider
        S->>U: Show consent screen
        U->>S: Authorize application
        S->>F: Redirect with authorization code
        F->>A: Exchange code for tokens
        A->>S: Request access token and user info
        S-->>A: Access token + user data
        A->>DB: Find or create user account
        A->>DB: Link social account
        A->>DB: Check email verification status
        alt Email not verified
            A->>A: Send verification email
            A-->>F: Email verification required
            F->>U: Redirect to email verification
        else Email verified
            A->>DB: Check 2FA status
            alt 2FA not enabled
                A->>A: Require 2FA setup
                A-->>F: 2FA setup required
                F->>U: Redirect to 2FA setup
            else 2FA enabled
                A-->>F: Require 2FA verification
                F->>U: Redirect to 2FA verification
            end
        end
        
    else Passkey Login
        U->>F: Click passkey login
        F->>A: Initiate passkey authentication
        A->>A: Generate authentication challenge
        A-->>F: Return challenge
        F->>U: Prompt for passkey
        U->>F: Use biometric/security key
        F->>A: Submit authentication response
        A->>A: Verify passkey signature
        A->>DB: Find passkey and user
        A->>DB: Create session
        A-->>F: Login successful
        F->>U: Redirect to dashboard
    end
```

## Detailed Process Steps

### 1. Email/Password Authentication

#### Input Validation

```javascript
const credentials = {
  email: data.email.toLowerCase().trim(),
  password: data.password
};

if (!isValidEmail(credentials.email)) {
  throw new Error("Invalid email format");
}

if (!credentials.password) {
  throw new Error("Password is required");
}
```

#### User Lookup

```javascript
const user = await db.query.userTable.findFirst({
  where: eq(userTable.email, credentials.email)
});

if (!user) {
  // Use consistent timing to prevent enumeration attacks
  await bcrypt.compare("dummy", dummyHash);
  throw new Error("Invalid credentials");
}
```

#### Password Verification

```javascript
const isValidPassword = await bcrypt.compare(credentials.password, user.password);
if (!isValidPassword) {
  // Log failed attempt for security monitoring
  await logFailedLogin(user.email, ipAddress);
  throw new Error("Invalid credentials");
}
```

#### Account Status Check

```javascript
if (user.banned) {
  if (user.banExpires && user.banExpires > new Date()) {
    throw new Error(`Account banned until ${user.banExpires}`);
  } else if (!user.banExpires) {
    throw new Error("Account permanently banned");
  }
}
```

### 2. Social Authentication

#### OAuth Flow

```javascript
// Initiate OAuth
const authUrl = `https://accounts.google.com/oauth/authorize?${new URLSearchParams({
  client_id: process.env.GOOGLE_CLIENT_ID,
  redirect_uri: `${process.env.BASE_URL}/api/auth/callback/google`,
  scope: 'openid email profile',
  response_type: 'code',
  state: generateState()
})}`;

// Exchange code for tokens
const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri: `${process.env.BASE_URL}/api/auth/callback/google`,
    grant_type: 'authorization_code'
  })
});

// Get user info
const userInfo = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
  headers: { Authorization: `Bearer ${accessToken}` }
});
```

#### Account Linking

```javascript
let user = await db.query.userTable.findFirst({
  where: eq(userTable.email, userInfo.email)
});

if (!user) {
  // Create new user from social login
  user = await db.insert(userTable).values({
    id: generateId(),
    name: userInfo.name,
    email: userInfo.email.toLowerCase(),
    username: generateUsername(userInfo.email),
    emailVerified: true, // Social emails are pre-verified
    twoFactorEnabled: false,
    role: 'user',
    banned: false,
    createdAt: new Date(),
    updatedAt: new Date()
  });
}

// Link social account
await db.insert(accountTable).values({
  id: generateId(),
  userId: user.id,
  providerId: 'google',
  accountId: userInfo.id,
  accessToken,
  refreshToken,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### 3. Passkey Authentication

#### Challenge Generation

```javascript
const challenge = await generateAuthenticationChallenge({
  rpId: process.env.RP_ID || 'localhost',
  rpName: 'Vault Manager',
  allowCredentials: user.passkeys.map(passkey => ({
    id: passkey.credentialID,
    type: 'public-key',
    transports: passkey.transports?.split(',') || []
  })),
  userVerification: 'required'
});
```

#### Authentication Verification

```javascript
const verificationResult = await verifyAuthenticationResponse({
  response: credential,
  expectedChallenge: storedChallenge,
  expectedOrigin: process.env.BASE_URL,
  expectedRPID: process.env.RP_ID || 'localhost',
  authenticator: storedPasskey
});

if (!verificationResult.verified) {
  throw new Error("Passkey verification failed");
}
```

## Session Management

### Session Creation

```javascript
const session = await db.insert(sessionTable).values({
  id: generateId(),
  userId: user.id,
  token: generateSecureToken(),
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  ipAddress: clientIP,
  userAgent: userAgent,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### Cookie Configuration

```javascript
const cookieOptions = {
  name: 'session-token',
  value: session.token,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60, // 7 days
  path: '/'
};
```

## Security Measures

### Rate Limiting

```javascript
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per 15 minutes
  skipSuccessfulRequests: false,
  message: "Too many login attempts. Try again later."
});
```

### Brute Force Protection

```javascript
// Track failed attempts
const failedAttempts = await redis.get(`failed_login:${email}:${ipAddress}`);
if (failedAttempts >= 5) {
  const lockoutTime = await redis.get(`lockout:${email}:${ipAddress}`);
  if (lockoutTime > Date.now()) {
    throw new Error("Account temporarily locked. Try again later.");
  }
}
```

### Account Lockout

```javascript
if (failedAttempts >= 5) {
  await redis.setex(`lockout:${email}:${ipAddress}`, 900, Date.now() + 900000); // 15 minutes
  await sendSecurityAlert(email, "Multiple failed login attempts detected");
}
```

## Error Handling

### Error Categories

| Error Type | HTTP Status | User Message | Security Action |
|------------|-------------|--------------|-----------------|
| Invalid Credentials | 401 | "Invalid email or password" | Log failed attempt |
| Account Banned | 403 | "Account suspended" | Log ban enforcement |
| Email Not Verified | 403 | "Please verify your email" | Send new OTP |
| 2FA Required | 403 | "2FA verification required" | Redirect to 2FA |
| Rate Limited | 429 | "Too many attempts. Try again later" | Enforce rate limit |
| Social Error | 400 | "Social login failed" | Log OAuth error |

### Consistent Responses

```javascript
// Prevent user enumeration by using consistent timing
const dummyHash = await bcrypt.hash("dummy", 12);
await bcrypt.compare("dummy", dummyHash); // Always perform this comparison

// Generic error messages
const getErrorMessage = (error) => {
  const errorMap = {
    'INVALID_CREDENTIALS': "Invalid email or password",
    'ACCOUNT_BANNED': "Account suspended",
    'EMAIL_NOT_VERIFIED': "Please verify your email",
    'RATE_LIMITED': "Too many attempts. Try again later"
  };
  return errorMap[error.code] || "Login failed";
};
```

## Post-Login Flow

### Redirect Logic

```mermaid
flowchart TD
    A[Login Successful] --> B{Email Verified?}
    B -->|No| C[Email Verification]
    B -->|Yes| D{2FA Enabled?}
    D -->|No| E[Require 2FA Setup]
    D -->|Yes| F{2FA Verified?}
    F -->|No| G[2FA Verification]
    F -->|Yes| H[Grant Access]
    E --> I[2FA Setup Flow]
    G --> J[2FA Verification Flow]
    I --> H
    J --> H
    C --> K[Send OTP]
    K --> L[Email Verification Page]
    L --> M[OTP Verification]
    M --> B
```

### Dashboard Access

```javascript
const redirectToDashboard = (user) => {
  // Check if user needs to complete any required steps
  if (!user.emailVerified) {
    return '/auth/verify-email';
  }
  if (!user.twoFactorEnabled) {
    return '/auth/2fa-setup';
  }
  return '/dashboard';
};
```

## Monitoring and Analytics

### Key Metrics

- Login success rate by authentication method
- Failed login attempts and patterns
- Account lockout frequency
- 2FA adoption rate
- Social login conversion rate

### Security Events

```javascript
// Log security events
logger.info('Login attempt', { 
  email: maskedEmail, 
  method: 'password',
  ip: ipAddress,
  userAgent: userAgent
});

logger.warn('Failed login', {
  email: maskedEmail,
  reason: 'invalid_password',
  ip: ipAddress,
  timestamp: new Date()
});

logger.error('Account lockout', {
  email: maskedEmail,
  ip: ipAddress,
  attempts: failedAttempts,
  lockoutDuration: '15 minutes'
});
```

## Performance Optimization

### Database Queries

```javascript
// Optimized user lookup with indexes
const user = await db.query.userTable.findFirst({
  where: and(
    eq(userTable.email, email),
    eq(userTable.banned, false)
  ),
  with: {
    accounts: true,
    passkeys: true,
    twoFactors: true
  }
});
```

### Caching Strategy

```javascript
// Cache user session data
const cacheKey = `user:${user.id}`;
await redis.setex(cacheKey, 3600, JSON.stringify({
  id: user.id,
  email: user.email,
  role: user.role,
  permissions: user.permissions
}));
```

## Related Flows

- [2FA Setup Flow](./2fa-setup-flow.md) - Two-factor authentication setup
- [2FA Verification Flow](./2fa-verification-flow.md) - Two-factor verification
- [Email Verification Flow](./email-verification-flow.md) - Email verification process
- [Password Reset Flow](./password-reset-flow.md) - Account recovery
- [Social Authentication Flow](./social-auth-flow.md) - OAuth social login
