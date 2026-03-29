# Capital One Hackathon Project - Frontend

A React-based frontend application built with Vite, featuring modern web technologies including Tailwind CSS for styling and React Router for navigation.

## 🚀 Features

- **React 19** - Latest React with modern features
- **Vite** - Fast build tool with Hot Module Replacement (HMR)
- **Tailwind CSS** - Utility-first CSS framework for rapid UI development
- **React Router** - Client-side routing
- **ESLint** - Code linting for better code quality
- **Chat Interface** - Interactive chat components
- **Plant Diagnosis** - Specialized plant diagnosis functionality
- **Authentication** - User login and signup system

## 📦 Prerequisites

Make sure you have the following installed on your machine:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## 🏃‍♂️ Running the Application

### Development Mode

To start the development server with hot reload:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Other Available Scripts

- **Build for production:**
  ```bash
  npm run build
  ```

- **Preview production build:**
  ```bash
  npm run preview
  ```

- **Lint code:**
  ```bash
  npm run lint
  ```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Chat.jsx        # Chat interface
│   ├── Login.jsx       # User authentication
│   ├── Signup.jsx      # User registration
│   └── PlantDiagnosis/ # Plant diagnosis feature
├── routes/             # Route configurations
├── services/           # API services
├── assets/             # Static assets
└── styles/             # CSS files
```

## 🎨 Styling

This project uses **Tailwind CSS** for styling. Custom fonts are included:
- TT Firs Neue Trial Regular
- TT Firs Neue Trial Medium  
- TT Firs Neue Trial DemiBold

## 🔧 Configuration

The project includes configuration for:
- **ESLint** - Code linting rules
- **PostCSS** - CSS processing with Tailwind
- **Vite** - Build tool configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` to check code quality
5. Submit a pull request

---

Built with ❤️ for Capital One Hackathon
