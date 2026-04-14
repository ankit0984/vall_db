# 2FA Setup Flow

## Overview

The Two-Factor Authentication (2FA) setup flow allows users to enable TOTP-based authentication for enhanced account security. This process generates a TOTP secret, creates backup codes, and guides users through the verification process.

## 2FA Setup Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth API
    participant DB as Database
    participant APP as Authenticator App
    participant QR as QR Code Generator

    Note over U,QR: 2FA Setup Process
    U->>F: Navigate to 2FA setup
    F->>A: GET /auth/2fa-setup
    A->>A: Check authentication status
    alt Not authenticated
        A-->>F: Redirect to login
        F->>U: Show login page
    else Authenticated
        A->>DB: Check 2FA status
        alt 2FA already enabled
            A-->>F: Redirect to dashboard
            F->>U: Already enabled message
        else 2FA not enabled
            A-->>F: Show setup form
            F->>U: Display password confirmation
        end
    end
    
    Note over U,DB: Password Confirmation
    U->>F: Enter current password
    F->>A: POST /api/auth/2fa/setup
    A->>A: Validate password format
    A->>DB: Verify user credentials
    DB-->>A: Password validation result
    
    alt Invalid password
        A-->>F: Invalid password error
        F->>U: Show error message
    else Valid password
        A->>A: Generate TOTP secret
        A->>A: Generate 10 backup codes
        A->>QR: Create QR code from TOTP URI
        QR-->>A: QR code data URL
        A->>DB: Store TOTP setup data
        A-->>F: Return QR code & backup codes
        F->>U: Show QR code & backup codes
    end
    
    Note over U,APP: User Setup Process
    U->>APP: Scan QR code
    alt QR scan successful
        APP-->>U: Show 6-digit code
        U->>F: Enter TOTP code
        F->>A: POST /api/auth/2fa/verify
        A->>A: Validate TOTP format
        A->>A: Verify TOTP code
        
        alt Invalid TOTP
            A-->>F: Invalid code error
            F->>U: Show error message
        else Valid TOTP
            A->>DB: Enable 2FA for user
            A->>DB: Store backup codes
            A->>DB: Log 2FA enablement
            A-->>F: 2FA enabled successfully
            F->>U: Show backup codes screen
        end
    else QR scan fails
        U->>F: Click "Can't scan?"
        F->>U: Show manual entry key
        U->>APP: Enter manual key
        APP-->>U: Show 6-digit code
        U->>F: Enter TOTP code
        F->>A: POST /api/auth/2fa/verify
        A->>A: Verify TOTP code
        A->>DB: Enable 2FA
        A-->>F: 2FA enabled
        F->>U: Show success message
    end
    
    Note over U,DB: Backup Code Confirmation
    U->>F: Click "I've saved my codes"
    F->>A: POST /api/auth/2fa/confirm-backup
    A->>DB: Mark backup codes as confirmed
    A-->>F: Confirmation successful
    F->>U: Redirect to dashboard
```

## Detailed Process Steps

### 1. Access Control

#### Authentication Check

```javascript
// Verify user is authenticated
const session = await auth.api.getSession({
  headers: await headers()
});

if (!session) {
  return NextResponse.redirect('/auth/login');
}

// Check if 2FA is already enabled
if (session.user.twoFactorEnabled) {
  return NextResponse.redirect('/dashboard');
}
```

### 2. Password Confirmation

#### Security Verification

```javascript
const setupRequest = await request.json();
const { password } = setupRequest;

// Verify user's current password
const user = await db.query.userTable.findFirst({
  where: eq(userTable.id, session.user.id)
});

const isValidPassword = await bcrypt.compare(password, user.password);
if (!isValidPassword) {
  throw new Error("Invalid password");
}
```

### 3. TOTP Secret Generation

#### Secret Creation

```javascript
import { generateTOTPSecret } from 'better-auth/totp';

const totpSecret = generateTOTPSecret({
  issuer: "Vault Manager",
  accountName: user.email,
  algorithm: "SHA1",
  digits: 6,
  period: 30
});

// Generate backup codes
const backupCodes = Array.from({ length: 10 }, () => 
  generateRandomString(8, "A-Z", "0-9")
);
```

#### QR Code Generation

```javascript
import QRCode from 'qrcode';

const totpUri = `otpauth://totp/Vault Manager:${user.email}?secret=${totpSecret.secret}&issuer=Vault+Manager&algorithm=SHA1&digits=6&period=30`;

const qrDataUrl = await QRCode.toDataURL(totpUri, {
  errorCorrectionLevel: 'M',
  type: 'image/png',
  quality: 0.92,
  margin: 1
});
```

### 4. TOTP Verification

#### Code Validation

```javascript
import { verifyTOTP } from 'better-auth/totp';

const { code } = await request.json();

// Verify TOTP code
const isValid = verifyTOTP({
  secret: storedSecret,
  code: code,
  algorithm: "SHA1",
  digits: 6,
  period: 30,
  window: 1 // Allow 1 period before/after for clock drift
});

if (!isValid) {
  throw new Error("Invalid authentication code");
}
```

#### 2FA Enablement

```javascript
// Enable 2FA for user
await db.update(userTable)
  .set({ twoFactorEnabled: true })
  .where(eq(userTable.id, user.id));

// Store TOTP secret and backup codes
await db.insert(twoFactorTable).values({
  id: generateId(),
  userId: user.id,
  secret: totpSecret.secret,
  backupCodes: JSON.stringify(backupCodes),
  createdAt: new Date()
});
```

## Security Considerations

### Rate Limiting

```javascript
const setupRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 setup attempts per 15 minutes
  message: "Too many 2FA setup attempts. Try again later."
});
```

### Backup Code Security

```javascript
// Generate cryptographically secure backup codes
const generateBackupCodes = (count = 10) => {
  return Array.from({ length: count }, () => 
    crypto.randomBytes(4).toString('hex').toUpperCase()
  );
};

// Hash backup codes before storage
const hashedBackupCodes = backupCodes.map(code => 
  bcrypt.hash(code, 10)
);
```

### Session Invalidation

```javascript
// Invalidate all existing sessions when 2FA is enabled
await db.delete(sessionTable)
  .where(eq(sessionTable.userId, user.id));

// Force re-authentication with 2FA
logger.info('2FA enabled - sessions invalidated', {
  userId: user.id,
  sessionsInvalidated: invalidatedCount
});
```

## Error Handling

### Error Categories

| Error Type | HTTP Status | User Message | Action |
|------------|-------------|--------------|--------|
| Not Authenticated | 401 | "Please login first" | Redirect to login |
| 2FA Already Enabled | 400 | "2FA is already enabled" | Redirect to dashboard |
| Invalid Password | 400 | "Invalid password" | Show error |
| Invalid TOTP | 400 | "Invalid authentication code" | Show error |
| Rate Limited | 429 | "Too many attempts. Try again later" | Enforce rate limit |
| QR Generation Error | 500 | "Failed to generate QR code" | Retry with manual key |

### User-Friendly Messages

```javascript
const getErrorMessage = (error, context) => {
  const messages = {
    'INVALID_PASSWORD': "The password you entered is incorrect. Please try again.",
    'INVALID_TOTP': "The authentication code is invalid. Please check your authenticator app.",
    'RATE_LIMITED': "For security, please wait before trying again.",
    'QR_ERROR': "Unable to generate QR code. You can enter the key manually."
  };
  return messages[error.code] || "An error occurred. Please try again.";
};
```

## Frontend Implementation

### React Component Structure

```javascript
const Setup2FA = () => {
  const [step, setStep] = useState('password'); // 'password' | 'qr' | 'verify' | 'backup'
  const [totpUri, setTotpUri] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [backupCodes, setBackupCodes] = useState([]);
  const [loading, setLoading] = useState(false);

  const handlePasswordSubmit = async (password) => {
    setLoading(true);
    try {
      const result = await setupTwoFactor({ password });
      setTotpUri(result.totpUri);
      setQrCode(result.qrCode);
      setBackupCodes(result.backupCodes);
      setStep('qr');
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  const handleTOTPVerify = async (code) => {
    setLoading(true);
    try {
      await verifyTwoFactor({ code });
      setStep('backup');
      toast.success("2FA enabled successfully!");
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  };
};
```

### UI Components

#### QR Code Display

```jsx
<div className="flex flex-col items-center gap-4">
  <img
    src={qrCode}
    alt="2FA QR Code"
    className="rounded-lg border w-48 h-48"
  />
  <p className="text-xs text-muted-foreground text-center">
    Can't scan? Enter this key manually:
    <br />
    <code className="font-mono text-sm">
      {totpUri.match(/secret=([^&]+)/)?.[1]}
    </code>
  </p>
</div>
```

#### Backup Codes Display

```jsx
<div className="grid grid-cols-2 gap-2">
  {backupCodes.map((code, index) => (
    <div
      key={index}
      className="rounded bg-muted px-3 py-1.5 text-sm font-mono text-center"
    >
      {code}
    </div>
  ))}
</div>
```

## Database Schema Impact

### Two Factor Table

```sql
CREATE TABLE two_factor (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  secret VARCHAR(255) NOT NULL,
  backup_codes TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
  INDEX idx_two_factor_user_id (user_id),
  INDEX idx_two_factor_secret (secret)
);
```

### User Table Update

```sql
UPDATE user 
SET two_factor_enabled = true, updated_at = NOW()
WHERE id = ?;
```

## Testing Scenarios

### Happy Path

1. User navigates to 2FA setup
2. User enters correct password
3. QR code and backup codes are generated
4. User scans QR code with authenticator app
5. User enters valid TOTP code
6. 2FA is enabled successfully
7. User confirms backup codes saved
8. User is redirected to dashboard

### Error Scenarios

1. **Not Authenticated**: Redirect to login
2. **2FA Already Enabled**: Show already enabled message
3. **Invalid Password**: Show password error
4. **Invalid TOTP**: Show code error with retry
5. **Rate Limited**: Show rate limit message
6. **QR Generation Error**: Show manual key option

### Edge Cases

1. **Clock Drift**: Allow 1 period before/after
2. **Backup Code Loss**: Warn about permanent loss
3. **Multiple Devices**: Allow multiple authenticator apps
4. **Session Invalidation**: Force re-login after setup

## Monitoring and Analytics

### Key Metrics

- 2FA adoption rate
- Setup completion rate
- Average setup time
- Backup code usage rate
- Support requests for 2FA issues

### Security Events

```javascript
logger.info('2FA setup initiated', {
  userId: user.id,
  ipAddress: clientIP,
  userAgent: userAgent
});

logger.info('2FA enabled', {
  userId: user.id,
  backupCodesGenerated: 10,
  sessionsInvalidated: invalidatedCount
});

logger.warn('2FA setup failed', {
  userId: user.id,
  reason: 'invalid_password',
  attempts: attemptCount
});
```

## Performance Considerations

### QR Code Generation

```javascript
// Cache QR codes temporarily
const qrCacheKey = `qr_2fa_${user.id}`;
const cachedQR = await redis.get(qrCacheKey);

if (cachedQR) {
  return JSON.parse(cachedQR);
}

const qrData = await generateQRCode(totpUri);
await redis.setex(qrCacheKey, 300, JSON.stringify(qrData)); // 5 minutes
```

### Database Optimization

```javascript
// Use transactions for atomic operations
await db.transaction(async (tx) => {
  await tx.update(userTable)
    .set({ twoFactorEnabled: true })
    .where(eq(userTable.id, user.id));
    
  await tx.insert(twoFactorTable)
    .values({
      id: generateId(),
      userId: user.id,
      secret: totpSecret.secret,
      backupCodes: JSON.stringify(backupCodes)
    });
    
  await tx.delete(sessionTable)
    .where(eq(sessionTable.userId, user.id));
});
```

## Related Flows

- [Login Flow](./login-flow.md) - Authentication with 2FA
- [2FA Verification Flow](./2fa-verification-flow.md) - 2FA login verification
- [Password Reset Flow](./password-reset-flow.md) - Account recovery with 2FA
