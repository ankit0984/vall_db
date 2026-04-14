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

For detailed authentication flow diagrams and explanations, please refer to the [documentation](./docs/) directory:

- [**Authentication Overview**](./docs/authentication-overview.md) - System architecture and components
- [**Registration Flow**](./docs/registration-flow.md) - User registration process
- [**Login Flow**](./docs/login-flow.md) - Authentication methods and security
- [**2FA Setup Flow**](./docs/2fa-setup-flow.md) - Two-factor authentication setup
- [**Complete Auth Flow**](./docs/complete-auth-flow.md) - End-to-end authentication flow
- [**Security Flows**](./docs/security-flows.md) - Security measures and protections

The documentation includes comprehensive Mermaid diagrams showing:
- User interaction flows
- API call sequences
- Security decision trees
- Database relationships
- Error handling processes
- Performance analysis
