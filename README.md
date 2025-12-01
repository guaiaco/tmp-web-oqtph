# WebOQTPH

A modern, full-stack web application built with Next.js, React, and TypeScript. This project showcases a clean, responsive design with dark mode support and integrates with Appwrite for backend services.

## 🚀 Key Features

### Core Functionality
- **Next.js 13+ with App Router**: Leverages the latest Next.js features including:
  - File-system based routing
  - Server Components by default
  - Nested layouts and loading states
  - Built-in API routes

### UI/UX
- **Responsive Design**: Fully responsive layout that works on all device sizes
- **Dark Mode**: Automatic dark/light theme based on system preferences with manual toggle
- **Modern UI Components**: Built with Headless UI for accessible, unstyled components
- **Icons**: Hero Icons for a consistent icon set

### State Management & Data Fetching
- **React Query**: Efficient server state management with built-in caching and background updates
- **Zustand**: Lightweight state management for client-side state
- **TypeScript**: Full type safety throughout the application

### Backend Integration
- **Appwrite**: Integrated for:
  - User authentication
  - Database operations
  - File storage
  - Real-time updates

## 🛠️ Technical Stack

### Frontend
- **Framework**: Next.js 13+ with App Router
- **Language**: TypeScript 5+
- **Styling**:
  - Tailwind CSS for utility-first styling
  - CSS Modules for component-scoped styles
  - PostCSS for CSS processing

### State Management
- **Server State**: React Query (TanStack Query)
- **Client State**: Zustand
- **Form Handling**: React Hook Form with Zod validation

### UI Components
- **Component Library**: Headless UI (unstyled, accessible components)
- **Icons**: Hero Icons
- **Animations**: Framer Motion for smooth transitions

### Backend & APIs
- **Backend as a Service**: Appwrite
- **API Routes**: Next.js API routes for server-side logic
- **Authentication**: JWT-based auth with Appwrite

### Development Tools
- **Linting**: ESLint with Next.js configuration
- **Formatting**: Prettier
- **Type Checking**: TypeScript
- **Package Manager**: npm / yarn

### Build & Deploy
- **Build Tool**: Next.js build system
- **Environment Variables**: Next.js environment configuration
- **Deployment**: Vercel (recommended) or any Node.js hosting

## 🧩 Project Architecture

### 📂 Directory Structure

```
src/
├── app/                    # Next.js 13+ App Router
│   ├── api/                # API routes (server-side)
│   ├── (auth)/             # Authentication related pages
│   ├── (dashboard)/        # Protected dashboard routes
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
│
├── components/            # Reusable UI components
│   ├── ui/                # Base UI components (buttons, inputs, etc.)
│   ├── layout/            # Layout components (header, footer, etc.)
│   └── shared/            # Shared components used across the app
│
├── context/               # React context providers
│   ├── AuthContext.tsx    # Authentication context
│   └── ThemeContext.tsx   # Theme management
│
├── hooks/                 # Custom React hooks
│   ├── useAuth.ts         # Authentication hooks
│   └── useTheme.ts        # Theme hooks
│
├── lib/                   # Utility functions and configurations
│   ├── appwrite.ts        # Appwrite client configuration
│   ├── constants.ts       # App constants
│   └── utils.ts           # Helper functions
│
└── types/                 # TypeScript type definitions
    ├── appwrite.types.ts  # Appwrite API types
    └── index.ts           # Shared type definitions
```

### 🧠 Core Concepts

1. **App Router (app/)**
   - Uses Next.js 13+ App Router for file-system based routing
   - Supports nested layouts and loading states
   - Server Components by default for better performance

2. **State Management**
   - **React Query**: For server state (data fetching, caching, synchronization)
   - **Zustand**: For client-side global state
   - **Context API**: For theme and auth state that needs React Context

3. **Styling Approach**
   - Tailwind CSS for utility-first styling
   - CSS Modules for component-scoped styles
   - Dark mode support via `next-themes`

4. **Authentication Flow**
   - JWT-based authentication with Appwrite
   - Protected routes using middleware
   - Server-side session management

## 🚀 Getting Started

### Prerequisites

- Node.js 18.0.0 or later
- npm or yarn package manager
- Appwrite instance (local or cloud)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/WebOQTPH.git
   cd WebOQTPH/web-app
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory:
   ```env
   # Appwrite Configuration
   NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_APPWRITE_ENDPOINT=your_appwrite_endpoint
   
   # Optional: Only if using specific Appwrite features
   NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id
   NEXT_PUBLIC_APPWRITE_COLLECTION_ID=your_collection_id
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🛠 Development Workflow

### Available Scripts

- `dev`: Start development server
- `build`: Create production build
- `start`: Start production server
- `lint`: Run ESLint
- `format`: Format code with Prettier

### Code Style

- **Naming Conventions**:
  - Components: PascalCase (e.g., `UserProfile.tsx`)
  - Hooks: `use` prefix (e.g., `useAuth.ts`)
  - Types/Interfaces: PascalCase with `.types.ts` suffix
  - Utility functions: camelCase

- **File Organization**:
  - One component per file
  - Group related components in feature folders
  - Keep test files next to the code they test

### Testing

Run tests with:
```bash
npm test
# or
yarn test
```

### Linting

```bash
# Check for linting errors
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix
```

## 🔧 Development

- Run the development server:
  ```bash
  npm run dev
  ```

- Build for production:
  ```bash
  npm run build
  ```

- Start the production server:
  ```bash
  npm start
  ```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Appwrite](https://appwrite.io/)
- [React Query](https://tanstack.com/query)
- [Zustand](https://zustand-demo.pmnd.rs/)
