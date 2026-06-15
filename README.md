# Student Registration App

Student Registration App is a TypeScript React Native project designed to manage student enrollment and role-based campus workflows with local persistence.

## Project Overview
This app enables students, teachers, and administrators to register, login, and manage academic enrollments from a mobile-first experience. It uses a local SQLite database and AsyncStorage for offline-first persistence and session restoration.

## Features
- User registration, login, and authentication
- Role-based dashboards for students, teachers, and admins
- Local SQLite persistence for users, subjects, and registrations
- SHA-256 password hashing with CryptoJS
- Toast notifications for validation and workflow feedback
- AsyncStorage session persistence for seamless reopen behavior
- Modular navigation with React Navigation
- State management with Zustand
- Error boundary support for reliability

## Technology Stack
- React Native 0.84.1
- TypeScript
- React Navigation
- Zustand
- react-native-sqlite-storage
- @react-native-async-storage/async-storage
- CryptoJS
- react-native-toast-message
- Jest
- ESLint
- Prettier
- CocoaPods (iOS dependency management)

## Installation Instructions
### Prerequisites
- Node.js >= 22.11.0
- npm
- Android Studio and Android SDK for Android development
- Xcode and CocoaPods for iOS development
- Ruby / Bundler for CocoaPods installation (optional)

### Install dependencies
```bash
cd StudentRegistrationApp
npm install
```

### iOS setup (macOS only)
```bash
cd ios
bundle install
cd ..
npx pod-install
```

## Configuration Steps
1. Install project dependencies with `npm install`.
2. For Android, verify `ANDROID_HOME` or `ANDROID_SDK_ROOT` points to the SDK directory.
3. For iOS, install native dependencies with `npx pod-install`.
4. Do not commit local environment files or secrets such as `.env`.
5. If you add custom configuration files, add them to `.gitignore`.

## Running the Application
### Start Metro bundler
```bash
npm start
```

### Run on Android
```bash
npm run android
```

### Run on iOS
```bash
npm run ios
```

### Run unit tests
```bash
npm test
```

### Run linting
```bash
npm run lint
```

## API Documentation
This application is native and uses local persistence only. There is no external REST API bundle included.

### Key modules
- `App.tsx`: bootstraps database initialization, session restore, navigation, and toast rendering.
- `src/database/db.ts`: initializes the SQLite database and PRAGMA settings.
- `src/database/schema.ts`: defines the local data model and creates tables.
- `src/database/seed.ts`: seeds initial data.
- `src/services/authService.ts`: handles authentication and password hashing.
- `src/store/useAuthStore.ts`: manages auth state with Zustand.
- `src/navigation/RootNavigator.tsx`: defines the app navigation flow.

## Screenshots
Add screenshots to the `screenshots/` folder and update the references below.

- `screenshots/login.png`
- `screenshots/register.png`
- `screenshots/student-dashboard.png`
- `screenshots/admin-dashboard.png`

## Folder Structure
```text
StudentRegistrationApp/
├── App.tsx
├── app.json
├── package.json
├── tsconfig.json
├── .gitignore
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── LICENSE
├── Gemfile
├── __tests__/
│   └── App.test.tsx
├── android/
├── ios/
├── src/
│   ├── components/
│   ├── constants/
│   ├── database/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── store/
│   ├── types/
│   └── utils/
└── node_modules/
```

## Future Enhancements
- Add remote backend sync and cloud API integration
- Add admin user and subject management interfaces
- Implement offline/online sync conflict resolution
- Add push notifications and activity alerts
- Add dark mode and accessibility improvements
- Add analytics and reporting dashboards

## Author
- Name: Your Name
- Email: your.email@example.com
- LinkedIn: https://www.linkedin.com/in/yourprofile
- GitHub: https://github.com/yourusername

## License
This project is licensed under the MIT License. See `LICENSE` for full details.
