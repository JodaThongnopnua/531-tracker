# 5-3-1 Tracker Architecture Documentation

## Table of Contents

- [Application Overview](#application-overview)
- [Project Structure](#project-structure)
- [Component Architecture](#component-architecture)
- [Data Flow](#data-flow)
- [Custom Hooks](#custom-hooks)
- [Firebase Integration](#firebase-integration)
- [Utilities & Services](#utilities--services)
- [Key Features Implementation](#key-features-implementation)
- [Authentication & Security](#authentication--security)
- [Dependencies](#dependencies)
- [Common Development Tasks](#common-development-tasks)
- [Troubleshooting Guide](#troubleshooting-guide)

---

## Application Overview

### Technology Stack

- **Frontend Framework**: React 18.2.0
- **Build Tool**: Vite 5.0.10
- **Styling**: Tailwind CSS 3.4.0
- **Backend/Database**: Firebase 12.8.0 (Firestore + Authentication)
- **Charting**: Chart.js 4.4.1 + react-chartjs-2 5.2.0

### Architecture Pattern

The application follows a **React + Firebase Backend** architecture:
- React handles all UI rendering and client-side logic
- Firebase provides authentication, real-time database, and offline persistence
- No custom backend server required
- Real-time synchronization across devices via Firestore

### Key Design Principles

1. **Offline-First**: App works fully offline with IndexedDB persistence
2. **Real-Time Sync**: Changes sync automatically across devices via Firestore listeners
3. **Multi-User Support**: Multiple users can use shared devices with profile management
4. **Optimistic Updates**: UI updates instantly while syncing in background
5. **Mobile-First Design**: Responsive UI optimized for mobile devices

---

## Project Structure

```
531-tracker/
├── public/
├── src/
│   ├── components/          # React components
│   │   ├── App.jsx          # Main app component (tab navigation)
│   │   ├── AuthScreen.jsx   # Login/signup UI
│   │   ├── AuthGuard.jsx    # Authentication wrapper
│   │   ├── TodayWorkout.jsx # Workout display
│   │   ├── PlateCalculator.jsx
│   │   ├── PRTracker.jsx    # PR logging & history
│   │   ├── ProgressChart.jsx # Progress visualization
│   │   ├── Settings.jsx     # User settings & 1RM config
│   │   ├── SyncStatus.jsx   # Sync indicator
│   │   ├── OfflineBanner.jsx # Offline notification
│   │   ├── UserSelector.jsx # Profile switcher
│   │   └── ErrorBoundary.jsx # Error handler
│   ├── contexts/
│   │   └── AuthContext.jsx  # Authentication state
│   ├── hooks/
│   │   ├── useAuth.js       # Auth hook
│   │   ├── useFirestore.js  # Firestore sync hook
│   │   └── useStorage.js    # (Legacy - replaced by useFirestore)
│   ├── utils/
│   │   ├── calculations.js  # 5-3-1 workout calculations
│   │   └── plateCalculator.js # Plate loading logic
│   ├── services/
│   │   └── profileManager.js # Multi-profile management
│   ├── config/
│   │   ├── firebase.js      # Firebase initialization
│   │   └── firebaseConfig.js # Config from env vars
│   ├── main.jsx             # App entry point
│   └── index.css            # Global styles
├── .env                     # Firebase credentials (not committed)
├── package.json
├── vite.config.js
└── tailwind.config.js
```

### Critical Paths to Know

- **Authentication Flow**: `main.jsx` → `AuthContext` → `AuthGuard` → `App.jsx`
- **Data Sync**: `useFirestore` hook → Firestore listeners → Component state
- **Workout Generation**: `TodayWorkout` → `calculations.js` → `generateWorkout()`
- **Profile Management**: `UserSelector` → `profileManager.js` → localStorage

---

## Component Architecture

### Complete Component Inventory

#### Core Application Components

**App.jsx** (Main Application)
- **Purpose**: Root application component with tab navigation
- **State**: `activeTab` (workout | plates | pr | chart | settings)
- **Props**: None
- **Hooks Used**: `useAuth()`, `useFirestore()`
- **Responsibilities**:
  - Tab navigation management
  - Renders active tab content
  - Displays sync status and offline banner
  - Shows loading state while fetching data

#### Authentication Components

**AuthScreen.jsx**
- **Purpose**: Login/signup interface
- **State**: `mode` (signin | signup), `email`, `password`, `displayName`, `error`, `loading`
- **Props**: None
- **Hooks Used**: `useAuth()`
- **Responsibilities**:
  - Email/password authentication
  - Google OAuth sign-in
  - Toggle between sign-in and sign-up modes
  - Error display

**AuthGuard.jsx**
- **Purpose**: Protects authenticated routes
- **Props**: `children` (React nodes)
- **Hooks Used**: `useAuth()`
- **Responsibilities**:
  - Show loading while checking auth
  - Render AuthScreen if not authenticated
  - Render children if authenticated

**UserSelector.jsx**
- **Purpose**: Profile switcher and user menu
- **State**: `showMenu` (boolean)
- **Props**: None
- **Hooks Used**: `useAuth()`
- **Responsibilities**:
  - Display current user
  - Show dropdown with all profiles
  - Switch between profiles
  - Remove profiles

#### Workout Components

**TodayWorkout.jsx**
- **Purpose**: Display 5-3-1 workout for selected week/day
- **State**: `week` (1-4), `selectedDay` (0-2)
- **Props**: `lifts` (object with oneRM values)
- **Responsibilities**:
  - Week and day selection
  - Generate workout using `generateWorkout()`
  - Display warmup, working sets, and BBB sets
  - Show plate calculations for each set
  - Empty state when no 1RMs set

**PlateCalculator.jsx**
- **Purpose**: Calculate and visualize plate loading
- **State**: `weight` (number)
- **Props**: None
- **Responsibilities**:
  - Input for target weight
  - Calculate plates needed per side
  - Visual plate representation
  - Quick weight buttons (135, 185, 225, etc.)

**PRTracker.jsx**
- **Purpose**: Log and display personal records
- **State**: `lift`, `weight`, `reps`
- **Props**: `prHistory`, `onAddPR`, `onClearHistory`
- **Responsibilities**:
  - PR entry form
  - Calculate E1RM automatically
  - Display best PRs by lift
  - Show PR history (chronological)
  - Clear all PRs

**ProgressChart.jsx**
- **Purpose**: Visualize PR progress over time
- **State**: `selectedLift` ('all' | lift name)
- **Props**: `prHistory`, `lifts`
- **Hooks Used**: Chart.js
- **Responsibilities**:
  - Filter by lift or show all
  - Line chart of E1RM over time
  - Display current 1RMs

**Settings.jsx**
- **Purpose**: Configure 1RMs and account settings
- **State**: `showReset` (boolean)
- **Props**: `lifts`, `onUpdateLift`, `onBumpLifts`, `syncStatus`, `lastSyncTime`
- **Hooks Used**: `useAuth()`
- **Responsibilities**:
  - Display account info
  - Show sync status
  - Update individual lift 1RMs
  - Bump lifts after cycle completion
  - Sign out

#### UI/UX Components

**SyncStatus.jsx**
- **Purpose**: Display sync status indicator
- **Props**: `status` (syncing | synced | offline | error), `lastSyncTime`
- **Responsibilities**:
  - Show color-coded status icon
  - Display tooltip with sync time
  - Update in real-time

**OfflineBanner.jsx**
- **Purpose**: Notify user when offline
- **Props**: `syncStatus`
- **Responsibilities**:
  - Show yellow banner when offline
  - Explain offline mode functionality
  - Auto-hide when back online

**ErrorBoundary.jsx**
- **Purpose**: Catch and display React errors gracefully
- **State**: `hasError`, `error`
- **Props**: `children`
- **Responsibilities**:
  - Catch errors in child components
  - Display error UI with details
  - Provide reset button

### Component Hierarchy

```
main.jsx
└── AuthProvider (Context)
    └── App.jsx
        ├── ErrorBoundary
        ├── AuthGuard
        │   └── AuthScreen (if not authenticated)
        ├── Header
        │   ├── SyncStatus
        │   └── UserSelector
        ├── OfflineBanner
        ├── Main Content (based on activeTab)
        │   ├── TodayWorkout
        │   ├── PlateCalculator
        │   ├── PRTracker
        │   ├── ProgressChart
        │   └── Settings
        └── Bottom Navigation
```

---

## Data Flow

### User Action → Firebase → UI Flow

```
1. User Action (e.g., update 1RM)
   ↓
2. Component calls hook method (e.g., updateLift())
   ↓
3. Optimistic UI Update (immediate feedback)
   ↓
4. useFirestore writes to Firestore
   ↓
5. Firestore real-time listener fires
   ↓
6. Hook updates local state
   ↓
7. React re-renders with confirmed data
```

### Firestore Data Structure

```
users/ (collection)
  {userId}/ (document)

    lifts/ (subcollection)
      current/ (document)
        squat: 275
        bench: 175
        deadlift: 300
        press: 120
        updatedAt: timestamp

    prs/ (subcollection)
      {autoId}/ (document)
        date: "2024-01-15"
        lift: "squat"
        weight: 225
        reps: 5
        e1rm: 253.5
        timestamp: timestamp
```

### State Management Approach

The app uses **React Context + Hooks** for state management:

- **AuthContext**: Global authentication state
  - `user` - Current Firebase user
  - `loading` - Auth check in progress
  - `error` - Auth errors
  - `profiles` - List of saved profiles
  - Methods: `signUp()`, `signIn()`, `signOut()`, `switchProfile()`, `removeProfile()`

- **useFirestore Hook**: Workout data state
  - `lifts` - User's 1RM values
  - `prHistory` - Array of PR entries
  - `loading` - Initial data fetch
  - `syncStatus` - Current sync state
  - `lastSyncTime` - Last successful sync
  - Methods: `updateLift()`, `addPR()`, `clearPRHistory()`, `bumpLifts()`

- **Component Local State**: UI-specific state
  - Tab selection, form inputs, dropdowns, etc.

### Real-Time Sync Mechanics

1. **Setup**: `useFirestore` creates Firestore listeners on mount
2. **Listen**: `onSnapshot()` listens to user's document and subcollections
3. **Update**: When data changes in Firestore (from any device):
   - Listener callback fires
   - Hook updates local state
   - React re-renders components
4. **Offline**: Changes queue locally, sync when reconnected
5. **Optimistic Updates**: UI updates before Firestore confirms

---

## Custom Hooks

### useFirestore

**Location**: `src/hooks/useFirestore.js`

**Purpose**: Manages all workout data with real-time Firestore synchronization

**State Managed**:
- `lifts`: Object with 1RM values for each lift
- `prHistory`: Array of PR entries
- `loading`: Boolean for initial load
- `syncStatus`: 'syncing' | 'synced' | 'offline' | 'error'
- `lastSyncTime`: Date of last successful sync

**Methods**:

```javascript
// Update a single lift's 1RM
updateLift(lift, oneRM)
// Example: updateLift('squat', 275)

// Add a new PR entry
addPR(lift, weight, reps, e1rm)
// Example: addPR('bench', 225, 5, 253.5)

// Clear all PR history
clearPRHistory()

// Bump all lifts after cycle completion
bumpLifts(increments)
// Example: bumpLifts({ squat: 10, deadlift: 10, bench: 5, press: 5 })
```

**Usage Example**:

```javascript
import { useFirestore } from './hooks/useFirestore';

function MyComponent() {
  const {
    lifts,
    prHistory,
    loading,
    syncStatus,
    updateLift,
    addPR
  } = useFirestore();

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <button onClick={() => updateLift('squat', 285)}>
        Update Squat
      </button>
    </div>
  );
}
```

**Implementation Details**:
- Uses `onSnapshot()` for real-time listeners
- Implements optimistic updates for instant UI feedback
- Monitors online/offline status with `navigator.onLine`
- Cleans up listeners on unmount
- Automatically retries failed operations

### useAuth

**Location**: `src/hooks/useAuth.js`

**Purpose**: Provides access to authentication context

**Returns**: AuthContext value containing:
- `user`: Current Firebase user object
- `loading`: Auth initialization state
- `error`: Auth error messages
- `profiles`: Array of saved profiles
- `signUp(email, password, displayName)`: Create new account
- `signIn(email, password)`: Sign in existing user
- `signInWithGoogle()`: OAuth with Google
- `signOut()`: Sign out current user
- `switchProfile(userId)`: Switch to different profile
- `removeProfile(userId)`: Remove a profile

**Usage Example**:

```javascript
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { user, signIn, signOut } = useAuth();

  if (!user) {
    return <button onClick={() => signIn(email, password)}>Sign In</button>;
  }

  return (
    <div>
      <p>Welcome {user.displayName}</p>
      <button onClick={signOut}>Sign Out</button>
    </div>
  );
}
```

---

## Firebase Integration

### Configuration Setup

**Files**:
- `.env`: Environment variables (not committed to git)
- `src/config/firebaseConfig.js`: Reads env vars
- `src/config/firebase.js`: Initializes Firebase

**Environment Variables** (`.env`):
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Authentication Methods

1. **Email/Password**:
   - `createUserWithEmailAndPassword()`
   - `signInWithEmailAndPassword()`
   - `updateProfile()` for display name

2. **Google OAuth**:
   - `signInWithPopup()` with `GoogleAuthProvider`
   - Automatic profile creation

### Firestore Collections and Documents

**Security**: Each user can only access their own data

**Structure**:
```
/users/{userId}/lifts/current
  - squat, bench, deadlift, press (numbers)
  - updatedAt (timestamp)

/users/{userId}/prs/{autoId}
  - date (string, ISO format)
  - lift (string)
  - weight (number)
  - reps (number)
  - e1rm (number)
  - timestamp (server timestamp)
```

### Security Rules

**Location**: Firebase Console → Firestore → Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

**Explanation**:
- Users must be authenticated (`request.auth != null`)
- Users can only access their own data (`request.auth.uid == userId`)
- All subcollections inherit the same rules (`{document=**}`)

### Offline Persistence Mechanics

**Configuration** (`src/config/firebase.js`):
```javascript
import { enableIndexedDbPersistence } from 'firebase/firestore';

enableIndexedDbPersistence(firestore).catch((err) => {
  if (err.code === 'failed-precondition') {
    // Multiple tabs open
  } else if (err.code === 'unimplemented') {
    // Browser doesn't support
  }
});
```

**How It Works**:
1. Firestore caches all data in IndexedDB
2. Reads serve from cache (even offline)
3. Writes queue locally when offline
4. Auto-syncs when connection restored
5. Conflict resolution handled by Firestore

---

## Utilities & Services

### calculations.js

**Location**: `src/utils/calculations.js`

**Purpose**: All 5-3-1 program calculations

**Key Functions**:

```javascript
// Round weight to nearest 5 lbs
roundToNearest5(weight) → number

// Calculate Training Max (90% of 1RM, rounded to 5)
calculateTM(oneRM) → number

// Calculate Estimated 1RM using Brzycki formula
calculateE1RM(weight, reps) → number

// Calculate working weight from TM and percentage
calculateWeight(trainingMax, percentage) → number

// Get BBB percentage based on week
getBBBPercent(week, lift) → number

// Generate complete workout for week/day
generateWorkout(week, dayIndex, lifts) → object

// Format lift name for display
formatLiftName(lift) → string
```

**Constants**:
- `WEEK_PATTERNS`: 4-week cycle configurations
  - Week 1: 5/5/5+ (65%, 75%, 85%)
  - Week 2: 3/3/3+ (70%, 80%, 90%)
  - Week 3: 5/3/1+ (75%, 85%, 95%)
  - Week 4: Deload (40%, 50%, 60%)
- `WARMUP_SETS`: Standard warmup (40%, 50%, 60%)
- `BBB_SETS`: 5 sets of 5 reps
- `WORKOUT_DAYS`: 3-day split configuration

**generateWorkout() Return Value**:
```javascript
{
  week: 1,
  weekName: "5/5/5+",
  isDeload: false,
  day: "Squat + Bench",
  dayIndex: 0,
  main: {
    lift: "squat",
    trainingMax: 250,
    warmup: [{ weight, reps, percent }, ...],
    working: [{ weight, reps, percent, isAmrap }, ...],
    bbb: { weight, sets, reps, percent }
  },
  secondary: { ... }
}
```

### plateCalculator.js

**Location**: `src/utils/plateCalculator.js`

**Purpose**: Calculate plate loading for barbell exercises

**Constants**:
- `AVAILABLE_PLATES`: [45, 35, 25, 10, 5, 2.5] (in lbs)
- `BAR_WEIGHT`: 45 lbs

**Key Functions**:

```javascript
// Calculate plates needed per side
calculatePlates(totalWeight) → {
  plates: [45, 25, 10],  // Per side, ordered
  remainder: 0,           // Weight that can't be made
  perSide: 80            // Total weight per side
}

// Format plates as readable string
formatPlates(totalWeight) → string
// Example: "1×45 + 1×25 + 1×10"

// Get bar weight
getBarWeight() → 45

// Get available plates array
getAvailablePlates() → [45, 35, 25, 10, 5, 2.5]
```

**Algorithm**: Greedy approach, uses largest plates first

### profileManager.js

**Location**: `src/services/profileManager.js`

**Purpose**: Manage multiple user profiles on a single device using localStorage

**Security Note**: Only stores `userId`, `email`, `displayName` - NO tokens or passwords

**Storage Keys**:
- `531-tracker-profiles`: Array of profile objects
- `531-tracker-active-profile`: Current active userId

**Functions**:

```javascript
// Get all saved profiles
getProfiles() → [{ userId, email, displayName, lastActive }, ...]

// Save or update a profile
saveProfile({ userId, email, displayName })

// Remove a profile
removeProfile(userId)

// Set active profile
setActiveProfile(userId)

// Get active profile ID
getActiveProfile() → userId | null

// Clear all profiles (testing/debugging)
clearAllProfiles()
```

**Usage Example**:
```javascript
import { saveProfile, getProfiles, setActiveProfile } from './services/profileManager';

// Save current user
saveProfile({
  userId: 'abc123',
  email: 'user@example.com',
  displayName: 'John Doe'
});

// Get all profiles
const profiles = getProfiles();

// Switch to different profile
setActiveProfile('abc123');
```

---

## Key Features Implementation

### 5-3-1 Workout Generation Algorithm

**Implementation**: `generateWorkout()` in `calculations.js`

**Steps**:
1. Get week pattern (1-4) from `WEEK_PATTERNS`
2. Get day configuration from `WORKOUT_DAYS[dayIndex]`
3. Calculate Training Max for both lifts (90% of 1RM)
4. Generate warmup sets (if not deload week)
5. Generate working sets based on week pattern
6. Calculate BBB sets with progressive percentages
7. Return complete workout object

**Week Progression**:
- Week 1: Volume week (5/5/5+, BBB at 65%)
- Week 2: Medium week (3/3/3+, BBB at 70%)
- Week 3: Intensity week (5/3/1+, BBB at 75%)
- Week 4: Deload week (5/5/5 at lower %, no BBB)

### PR Tracking and E1RM Calculation

**E1RM Formula** (Brzycki):
```
E1RM = weight × reps × 0.0333 + weight
```

**Implementation**:
1. User logs weight and reps in `PRTracker`
2. `calculateE1RM()` computes estimated 1RM
3. PR entry saved to Firestore with all values
4. Chart displays E1RM progression over time
5. Best E1RMs displayed per lift

**Data Storage**:
- Each PR is a separate document in `/users/{userId}/prs/`
- Sorted by date (newest first)
- Grouped by lift for best PR calculation

### Plate Calculator Logic

**Implementation**: `calculatePlates()` in `plateCalculator.js`

**Algorithm**:
1. Subtract bar weight (45 lbs)
2. Divide by 2 (weight per side)
3. Greedy algorithm: use largest plates first
4. Track remainder (if exact weight not possible)

**Example**:
- Target: 225 lbs
- Per side: (225 - 45) / 2 = 90 lbs
- Plates: 1×45 + 1×35 + 1×10 = 90 lbs ✓

**Visual Representation**:
- Colored divs sized proportionally to plate weight
- Height: `plate × 1.5 + 20` (max 80px)
- Width: 24px for large plates, 16px for small

### Progress Chart Rendering

**Implementation**: `ProgressChart` component using Chart.js

**Features**:
1. Filter by lift or show all lifts
2. Line chart with tension: 0.3 (smooth curves)
3. spanGaps: true (connects points with missing dates)
4. Color-coded by lift
5. X-axis: dates, Y-axis: E1RM in lbs

**Data Processing**:
1. Filter PRs by selected lift
2. Group by date and lift (best E1RM per day)
3. Create dataset for each lift
4. Chart.js renders with responsive options

### Offline Support Implementation

**Components**:
1. **IndexedDB Persistence**: `enableIndexedDbPersistence()` in Firebase config
2. **Online/Offline Detection**: Event listeners in `useFirestore`
3. **UI Indicators**: `OfflineBanner` and `SyncStatus` components
4. **Queued Operations**: Firestore handles write queue automatically

**Behavior**:
- **Online**: Real-time sync, green status
- **Offline**: Yellow banner, operations queue locally
- **Reconnect**: Auto-sync queued operations, banner disappears

### Multi-Device Synchronization

**How It Works**:
1. User signs in on Device A → Firestore listeners established
2. User updates 1RM → Write to Firestore
3. Firestore propagates change to all listening devices
4. Device B's listener fires → `useFirestore` updates state
5. Device B re-renders with new data

**Conflict Resolution**:
- Firestore uses server timestamps
- Last write wins
- Optimistic updates may revert if conflicts occur

---

## Authentication & Security

### Auth Flow Diagram

```
App Start
  ↓
AuthProvider initializes
  ↓
onAuthStateChanged listener
  ↓
┌─────────────────┐
│  Authenticated? │
└─────────────────┘
   │            │
  Yes          No
   │            │
   ↓            ↓
App.jsx    AuthScreen
   │
   ↓
Load user data
   ↓
Setup Firestore listeners
   ↓
Ready to use
```

### Security Rules Explanation

**Rule**: Users can only access `/users/{userId}` where `userId == request.auth.uid`

**Why This Works**:
- Firebase Auth provides verified `request.auth.uid`
- Firestore validates each request against rules
- Even if client is compromised, server enforces rules
- No way to read/write other users' data

**Example Requests**:
```javascript
// ✅ Allowed
GET /users/abc123/lifts/current
  (when request.auth.uid = 'abc123')

// ❌ Denied
GET /users/xyz789/lifts/current
  (when request.auth.uid = 'abc123')
```

### Profile Management Security

**What's Stored Locally**:
- ✅ User ID
- ✅ Email
- ✅ Display name
- ✅ Last active timestamp

**What's NOT Stored**:
- ❌ Passwords
- ❌ Auth tokens
- ❌ Firebase credentials
- ❌ Workout data

**Why This Is Safe**:
- Profile list only contains public info
- Switching profiles requires re-authentication
- Firebase tokens stored securely by Firebase SDK
- Workout data always fetched from Firestore

### Data Isolation

**Firestore Structure** ensures complete isolation:
```
/users/{userId}/...
```

**Benefits**:
- Each user's data in separate top-level document
- No shared collections
- Security rules enforce at document level
- Impossible to accidentally access other users' data

---

## Dependencies

### Core Dependencies

**React** (18.2.0)
- **Why**: Modern UI library, hooks API, virtual DOM
- **Used For**: All component rendering and state management

**Firebase** (12.8.0)
- **Why**: Complete backend solution (auth + database + offline)
- **Used For**: Authentication, Firestore database, real-time sync

**Chart.js** (4.4.1) + **react-chartjs-2** (5.2.0)
- **Why**: Powerful charting library with React wrapper
- **Used For**: Progress chart visualization

**React DOM** (18.2.0)
- **Why**: React rendering for web
- **Used For**: Mounting React app to DOM

### Dev Dependencies

**Vite** (5.0.10)
- **Why**: Fast build tool, instant HMR, optimized production builds
- **Used For**: Development server, building for production

**@vitejs/plugin-react** (4.2.1)
- **Why**: React support for Vite (JSX, Fast Refresh)
- **Used For**: Transforming JSX, hot module replacement

**Tailwind CSS** (3.4.0)
- **Why**: Utility-first CSS framework, fast styling
- **Used For**: All application styling

**PostCSS** (8.4.32) + **Autoprefixer** (10.4.16)
- **Why**: CSS processing for Tailwind
- **Used For**: Compiling Tailwind classes, adding vendor prefixes

**@types/react** + **@types/react-dom**
- **Why**: TypeScript definitions (for better IDE support)
- **Used For**: IntelliSense and type checking (even in JS files)

### Why Each Major Dependency

**Firebase over alternatives**:
- No backend code needed
- Real-time sync built-in
- Offline support included
- Free tier is generous
- OAuth integrations ready
- Scales automatically

**Vite over Create React App**:
- 10x faster dev server startup
- Instant HMR (hot module replacement)
- Smaller production bundles
- Better developer experience
- Active development

**Tailwind over CSS frameworks**:
- Utility-first = faster development
- No unused CSS in production
- Consistent design system
- Mobile-first responsive
- Dark mode support

**Chart.js over alternatives**:
- Lightweight and fast
- Responsive by default
- Good React integration
- Wide browser support
- Well documented

---

## Common Development Tasks

### Adding a New Component

1. Create component file in `src/components/`
2. Import required hooks and utilities
3. Define props and state
4. Implement UI with Tailwind classes
5. Export component
6. Import in parent component

**Example**:
```javascript
// src/components/MyComponent.jsx
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function MyComponent({ someProp }) {
  const [state, setState] = useState(initialValue);
  const { user } = useAuth();

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">My Component</h2>
      {/* ... */}
    </div>
  );
}
```

### Modifying Workout Calculations

**File**: `src/utils/calculations.js`

**Common Changes**:

1. **Adjust Percentages**:
   - Edit `WEEK_PATTERNS` object
   - Modify `percent` values in sets array

2. **Change BBB Progression**:
   - Edit `getBBBPercent()` function
   - Adjust percentage per week

3. **Add New Week Pattern**:
   - Add entry to `WEEK_PATTERNS`
   - Update `TodayWorkout` week selector

4. **Modify Warmup Sets**:
   - Edit `WARMUP_SETS` array
   - Change percentages or reps

**Example**:
```javascript
// Change Week 1 to 5/5/3+ instead of 5/5/5+
export const WEEK_PATTERNS = {
  1: {
    name: '5/5/3+',
    sets: [
      { percent: 0.65, reps: 5 },
      { percent: 0.75, reps: 5 },
      { percent: 0.85, reps: '3+', isAmrap: true } // Changed from 5+
    ]
  },
  // ...
};
```

### Adding New Lift Types

**Steps**:
1. Add lift to `LIFTS` array in relevant components
2. Update `calculations.js` if different TM calculation needed
3. Add to `WORKOUT_DAYS` if it should be a main lift
4. Update Firestore structure (if needed)
5. Add color to `LIFT_COLORS` in `ProgressChart`

**Example**:
```javascript
// In calculations.js
const LIFTS = ['squat', 'bench', 'deadlift', 'press', 'frontSquat'];

// In ProgressChart.jsx
const LIFT_COLORS = {
  // ...
  frontSquat: { border: 'rgb(251, 146, 60)', bg: 'rgba(251, 146, 60, 0.5)' }
};
```

### Changing Firebase Structure

**Careful**: This requires data migration for existing users

**Steps**:
1. Plan new structure
2. Update Firestore security rules
3. Modify `useFirestore` hook read/write logic
4. Update components that access the data
5. Write migration script (if needed)
6. Test thoroughly before deploying

**Example** (Adding workout history):
```javascript
// New structure
/users/{userId}/workouts/{workoutId}
  date, week, day, lifts, notes

// Update useFirestore
const workoutsRef = collection(firestore, 'users', user.uid, 'workouts');
onSnapshot(workoutsRef, (snapshot) => {
  // ...
});
```

### Debugging Sync Issues

**Tools**:
1. **Browser Console**: Check for errors
2. **Firebase Console**: View Firestore data directly
3. **Network Tab**: Monitor Firestore requests
4. **React DevTools**: Inspect component state

**Common Issues**:

1. **Not Syncing**:
   - Check internet connection
   - Verify Firebase config in `.env`
   - Check Firestore security rules
   - Look for auth errors in console

2. **Slow Sync**:
   - Check network speed
   - Verify IndexedDB not full
   - Look for large documents

3. **Data Not Updating**:
   - Check listener still active
   - Verify write succeeded (check console)
   - Confirm correct document path

**Debug Code**:
```javascript
// Add logging to useFirestore
useEffect(() => {
  console.log('Syncing lifts:', lifts);
  console.log('Sync status:', syncStatus);
}, [lifts, syncStatus]);
```

---

## Troubleshooting Guide

### Common Errors and Solutions

#### "Firebase: Error (auth/unauthorized-domain)"

**Cause**: Domain not in authorized domains list

**Solution**:
1. Go to Firebase Console → Authentication → Settings
2. Add your domain to "Authorized domains"
3. Include `localhost` for development

#### "Missing or insufficient permissions"

**Cause**: Firestore security rules blocking request

**Solutions**:
1. Verify user is authenticated
2. Check security rules in Firestore console
3. Ensure `userId` matches `request.auth.uid`
4. Look for typos in collection/document paths

**Debug**:
```javascript
// Check auth state
const { user } = useAuth();
console.log('User:', user?.uid);

// Verify document path
const docRef = doc(firestore, 'users', user.uid, 'lifts', 'current');
console.log('Document path:', docRef.path);
```

#### "Cannot read property 'oneRM' of undefined"

**Cause**: Lifts data not loaded yet

**Solution**: Add loading check
```javascript
if (loading) return <div>Loading...</div>;
if (!lifts) return <div>No data</div>;
```

#### "IndexedDB: Maximum storage reached"

**Cause**: Browser storage quota exceeded

**Solutions**:
1. Clear browser data
2. Reduce data stored in Firestore
3. Use a different browser

### Firebase Console Debugging

**View User Data**:
1. Go to Firebase Console
2. Navigate to Firestore Database
3. Browse to `/users/{userId}/`
4. View documents and subcollections

**Check Auth**:
1. Go to Authentication
2. View "Users" tab
3. Verify user exists and email verified

**Monitor Usage**:
1. Go to "Usage and billing"
2. Check read/write counts
3. Verify within quotas

### Network/Offline Debugging

**Test Offline Mode**:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Select "Offline" throttling
4. Try operations (should queue)
5. Go back online
6. Watch operations sync

**Check Sync Status**:
```javascript
// In useFirestore
useEffect(() => {
  console.log('Online status:', navigator.onLine);
  console.log('Sync status:', syncStatus);
}, [syncStatus]);
```

### State Management Issues

**Component Not Re-Rendering**:
- Check if state properly updated
- Verify hook dependencies
- Look for immutability issues

**Data Out of Sync**:
- Confirm listener still active
- Check if multiple tabs open (IndexedDB issue)
- Verify no conflicting updates

**Debug State**:
```javascript
// Use React DevTools
// Or add logging
useEffect(() => {
  console.log('State updated:', { lifts, prHistory, loading });
}, [lifts, prHistory, loading]);
```

### Build Issues

**Vite Build Fails**:
```bash
# Clear cache and rebuild
rm -rf node_modules .vite dist
npm install
npm run build
```

**Import Errors**:
- Check file paths (case-sensitive)
- Verify file extensions (.js vs .jsx)
- Ensure exports match imports

**Environment Variables Not Working**:
- Restart dev server after changing `.env`
- Verify `VITE_` prefix
- Check for typos

### Performance Issues

**Slow Loading**:
- Check network speed
- Verify data size (large PR history?)
- Look for unnecessary re-renders
- Use React DevTools Profiler

**Memory Leaks**:
- Ensure listeners cleaned up
- Check for forgotten intervals/timeouts
- Verify components unmount properly

**Debug Performance**:
```javascript
// Add logging
console.time('generateWorkout');
const workout = generateWorkout(week, day, lifts);
console.timeEnd('generateWorkout');
```

---

## Additional Resources

- **Firebase Documentation**: https://firebase.google.com/docs
- **React Documentation**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Chart.js**: https://www.chartjs.org/docs
- **Vite**: https://vitejs.dev/guide

---

**Document Version**: 1.0
**Last Updated**: 2026-01-26
**Maintained By**: Development Team
