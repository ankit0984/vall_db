# Vault Manager

A modern, secure vault management application built with Next.js 16, featuring authentication, dark mode, and a clean UI.

## 🚀 Features

- **🔐 Authentication** - Secure user authentication with Better Auth
- **🌙 Dark Mode** - Built-in theme switching with next-themes
- **📱 Responsive Design** - Mobile-first design with Tailwind CSS
- **🗄️ MongoDB Integration** - Scalable database backend
- **🎨 Modern UI** - Clean, accessible interface with shadcn/ui components
- **⚡ Fast Performance** - Optimized with Next.js 16 and React 19

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/)
- **UI**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Authentication**: [Better Auth](https://better-auth.com/)
- **Database**: [MongoDB](https://www.mongodb.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Theme**: [next-themes](https://github.com/pacocoursel/next-themes)
- **Package Manager**: [pnpm](https://pnpm.io/)

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB instance (local or cloud)
- pnpm package manager

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd vault_manager
pnpm install
```

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```env
# Database
MONGODB_URI="mongodb://localhost:27017/vault_manager"

# Authentication (Better Auth)
BETTER_AUTH_SECRET="your-secret-key"
BETTER_AUTH_URL="http://localhost:3000"

# OAuth Providers (Optional)
AUTH_GITHUB_ID="your-github-client-id"
AUTH_GITHUB_SECRET="your-github-client-secret"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"
```

### 3. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```
vault_manager/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── layout.js       # Root layout with theme provider
│   │   └── page.js         # Home page
│   ├── components/
│   │   └── ui/             # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   └── lib/                # Utility functions
├── public/                 # Static assets
├── .env.local             # Environment variables
└── fix-permissions.sh     # Permission fix script
```

## 🛠️ Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run Biome linter
pnpm format       # Format code with Biome
```

## 🔧 Troubleshooting

### Permission Issues

If you encounter permission errors, run the included fix script:

```bash
./fix-permissions.sh
```

This script fixes ownership issues that may occur from using `sudo` with package managers.

### Common Issues

1. **MongoDB Connection**: Ensure MongoDB is running and the URI is correct
2. **Auth Errors**: Check environment variables are properly set
3. **Build Failures**: Clear cache with `rm -rf .next && pnpm install`

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

```bash
pnpm build
pnpm start
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Better Auth Docs](https://better-auth.com/docs) - authentication setup
- [Tailwind CSS](https://tailwindcss.com/docs) - styling framework
- [MongoDB Node.js Driver](https://mongodb.github.io/node-mongodb-native/) - database integration

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ using [Next.js](https://nextjs.org) and [Better Auth](https://better-auth.com)
