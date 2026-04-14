# Registration Flow

## Overview

The registration flow handles new user account creation with email verification, password validation, and security checks. This process ensures that only legitimate users can create accounts while maintaining security standards.

## Registration Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant E as Email Service
    participant HIBP as HaveIBeenPwned

    Note over U,HIBP: Registration Process
    U->>F: Submit registration form
    F->>F: Client-side validation
    F->>A: POST /api/auth/signup
    
    Note over A,DB: Server-side validation
    A->>A: Validate input format
    A->>DB: Check if email exists
    A->>DB: Check if username exists
    DB-->>A: Availability status
    
    alt Email or username taken
        A-->>F: Return conflict error
        F->>U: Show error message
    else Available
        A->>HIBP: Check password breach
        HIBP-->>A: Breach status
        
        alt Password compromised
            A-->>F: Return security warning
            F->>U: Show breach warning
        else Password safe
            A->>A: Hash password (bcrypt)
            A->>DB: Create user account
            A->>DB: Set emailVerified = false
            A->>A: Generate 8-digit OTP
            A->>A: Set OTP expiry (5 minutes)
            A->>E: Send verification email
            A-->>F: Registration successful
            F->>U: Redirect to email verification
        end
    end
```

## Detailed Process Steps

### 1. Form Submission

**User Action**: User fills out the registration form with:
- Full Name
- Email Address
- Username
- Password
- Confirm Password

**Frontend Validation**:
- All fields are required
- Password must match confirmation
- Email format validation
- Username format validation
- Minimum password length (8 characters)

### 2. Server-Side Validation

**Input Validation**:
```javascript
const validation = {
  name: { required: true, minLength: 2, maxLength: 255 },
  email: { required: true, format: 'email' },
  username: { required: true, minLength: 3, maxLength: 255, pattern: /^[a-zA-Z0-9_]+$/ },
  password: { required: true, minLength: 8 }
}
```

**Database Checks**:
- Email uniqueness verification
- Username uniqueness verification
- Case-insensitive comparison

### 3. Password Security Check

**HaveIBeenPwned Integration**:
```javascript
if (process.env.NODE_ENV === "production") {
  const isCompromised = await haveIBeenPwned(password);
  if (isCompromised) {
    throw new Error("Password has been found in data breaches");
  }
}
```

### 4. Account Creation

**User Record Creation**:
```javascript
const user = await db.insert(userTable).values({
  id: generateId(),
  name: validatedData.name,
  email: validatedData.email.toLowerCase(),
  username: validatedData.username.toLowerCase(),
  password: await bcrypt.hash(password, 12),
  emailVerified: false,
  twoFactorEnabled: false,
  role: 'user',
  banned: false,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

### 5. Email Verification

**OTP Generation**:
```javascript
const otp = generateRandomString(8, "A-Z", "0-9");
const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
```

**Email Template**:
```html
<div style="font-family: Arial, sans-serif; line-height: 1.6;">
  <h2>Email Verification</h2>
  <p>Your verification code is:</p>
  <p style="font-size: 28px; font-weight: 700; letter-spacing: 4px;">${otp}</p>
  <p>This code expires in 5 minutes.</p>
  <p style="font-size: 12px; color: #666;">Request type: email-verification</p>
</div>
```

## Error Handling

### Client-Side Errors

| Error Type | Description | User Message |
|------------|-------------|--------------|
| Validation Error | Invalid input format | "Please check your input and try again" |
| Password Mismatch | Passwords don't match | "Passwords do not match" |
| Network Error | API call failed | "Network error. Please try again" |

### Server-Side Errors

| Error Type | HTTP Status | User Message |
|------------|-------------|--------------|
| Email Exists | 409 | "Email already registered" |
| Username Exists | 409 | "Username already taken" |
| Weak Password | 400 | "Password must be at least 8 characters" |
| Compromised Password | 400 | "Password found in data breaches. Choose another" |
| Rate Limit | 429 | "Too many registration attempts. Try again later" |

## Security Considerations

### Input Sanitization

```javascript
const sanitizedData = {
  name: sanitizeHtml(data.name.trim()),
  email: data.email.toLowerCase().trim(),
  username: data.username.toLowerCase().trim(),
  password: data.password // No trimming for passwords
};
```

### Rate Limiting

```javascript
rateLimit: {
  enabled: true,
  window: 900, // 15 minutes
  max: 3,      // 3 registrations per 15 minutes
  skipSuccessfulRequests: false
}
```

### Password Requirements

- Minimum 8 characters
- No common passwords
- HaveIBeenPwned check in production
- bcrypt hashing with 12 rounds

## Email Verification Flow

After successful registration, users are redirected to email verification:

```mermaid
flowchart TD
    A[Registration Complete] --> B[Send Verification Email]
    B --> C[Redirect to Verification Page]
    C --> D{User enters OTP}
    D -->|Valid OTP| E[Mark email verified]
    D -->|Invalid OTP| F[Show error]
    E --> G[Redirect to login]
    F --> H[Allow resend after 30s]
    H --> D
```

## Database Schema Impact

### User Table Update

```sql
INSERT INTO user (
  id, name, email, username, password, 
  emailVerified, twoFactorEnabled, role, 
  banned, createdAt, updatedAt
) VALUES (
  ?, ?, ?, ?, ?, 
  false, false, 'user', 
  false, NOW(), NOW()
);
```

### Verification Table Update

```sql
INSERT INTO verification (
  id, identifier, value, expiresAt, 
  createdAt, updatedAt
) VALUES (
  ?, ?, ?, NOW() + INTERVAL 5 MINUTE, 
  NOW(), NOW()
);
```

## Testing Scenarios

### Happy Path

1. User submits valid registration data
2. Email and username are available
3. Password passes security checks
4. Account is created successfully
5. Verification email is sent
6. User is redirected to verification page

### Error Scenarios

1. **Duplicate Email**: Return 409 with appropriate message
2. **Duplicate Username**: Return 409 with appropriate message
3. **Weak Password**: Return 400 with requirements
4. **Compromised Password**: Return 400 with breach warning
5. **Rate Limit**: Return 429 with retry information
6. **Email Service Failure**: Log error and return 500

## Performance Considerations

### Database Indexes

```sql
CREATE UNIQUE INDEX idx_user_email ON user(email);
CREATE UNIQUE INDEX idx_user_username ON user(username);
CREATE INDEX idx_verification_identifier ON verification(identifier);
CREATE INDEX idx_verification_expires ON verification(expiresAt);
```

### Async Operations

- Password hashing is CPU-intensive
- HaveIBeenPwned API calls are network-dependent
- Email sending should be non-blocking

## Monitoring and Logging

### Key Metrics

- Registration success rate
- Email verification completion rate
- Password breach detection rate
- Time to complete registration flow

### Log Events

```javascript
logger.info('User registration attempt', { email, username });
logger.warn('Registration failed - duplicate email', { email });
logger.error('Email service failure', { userId, error });
logger.info('Password breach detected', { email, breachCount });
```

## Related Flows

- [Email Verification Flow](./email-verification-flow.md) - Post-registration verification
- [Login Flow](./login-flow.md) - User authentication process
- [Password Reset Flow](./password-reset-flow.md) - Account recovery
