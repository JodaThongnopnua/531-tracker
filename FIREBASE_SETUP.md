# Firebase Setup Instructions

This guide will walk you through setting up Firebase for the 5-3-1 Tracker app to enable cross-device synchronization.

## Prerequisites

- A Google account
- The 531-tracker app code (already set up with Firebase SDK)

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "531-workout-tracker")
4. Click "Continue"
5. (Optional) Disable Google Analytics if you don't need it
6. Click "Create project"
7. Wait for the project to be created, then click "Continue"

## Step 2: Register Your Web App

1. In the Firebase console, click the **Web icon** (`</>`) to add a web app
2. Enter an app nickname (e.g., "531 Tracker Web")
3. **Do NOT** check "Firebase Hosting" (unless you plan to use it)
4. Click "Register app"
5. You'll see a configuration object with your Firebase credentials
6. **Copy these values** - you'll need them in Step 5

The config will look like this:
```javascript
{
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef..."
}
```

## Step 3: Enable Authentication

1. In the Firebase console, go to **Build** > **Authentication**
2. Click "Get started"
3. Go to the **Sign-in method** tab

### Enable Email/Password Authentication:
1. Click "Email/Password"
2. Toggle "Enable" to ON
3. Click "Save"

### Enable Google Authentication:
1. Click "Google"
2. Toggle "Enable" to ON
3. Enter a project support email (your email)
4. Click "Save"

### Add Authorized Domains:
1. Go to the **Settings** tab in Authentication
2. Scroll down to "Authorized domains"
3. Add `localhost` (should already be there)
4. Add your production domain if you have one (e.g., `your-app.com`)

## Step 4: Create Firestore Database

1. In the Firebase console, go to **Build** > **Firestore Database**
2. Click "Create database"
3. Choose a location (select one closest to your users)
4. Select **Start in production mode** (we'll add rules next)
5. Click "Enable"

### Add Security Rules:

1. Once the database is created, go to the **Rules** tab
2. Replace the default rules with the following:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Allow access to subcollections (lifts, prs)
      match /{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

3. Click "Publish"

These rules ensure that:
- Users must be authenticated to access data
- Users can only access their own data
- Each user's data is completely isolated

## Step 5: Configure the App

1. Open the `.env` file in the root of the `531-tracker` directory
2. Replace the placeholder values with your actual Firebase config from Step 2:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef...
```

3. Save the file

**Important:** Never commit the `.env` file to version control. It's already in `.gitignore`.

## Step 6: Test the App

1. Start the development server:
   ```bash
   cd 531-tracker
   npm run dev
   ```

2. Open the app in your browser (usually `http://localhost:5173`)

3. You should see the authentication screen

4. Try signing up with an email/password or Google account

5. Once signed in, try:
   - Setting your 1RMs in Settings
   - Adding a PR in the PRs tab
   - Open the app in another browser or device
   - Sign in with the same account
   - Verify your data syncs automatically

## Firestore Data Structure

Your data in Firestore will be organized like this:

```
users/ (collection)
  {userId}/ (document)
    email: "user@example.com"
    displayName: "John Doe"
    createdAt: timestamp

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

## Monitoring Usage

Firebase has a generous free tier:
- **Firestore:** 50K reads/day, 20K writes/day, 1GB storage
- **Authentication:** Unlimited free

For 2 active users, you'll use:
- ~100 reads/day
- ~20 writes/day
- <10MB storage

This is well within the free tier.

To monitor usage:
1. Go to Firebase Console
2. Navigate to **Usage and billing** > **Details**
3. View your current usage for Firestore and Authentication

## Optional: Set Up Billing Alerts

To avoid unexpected charges (though unlikely with personal use):

1. In Firebase console, go to **Usage and billing** > **Details**
2. Click "Set budget alerts"
3. Set a monthly budget (e.g., $5)
4. You'll receive email alerts if you approach the limit

## Troubleshooting

### "Firebase: Error (auth/unauthorized-domain)"
- Go to Firebase Console > Authentication > Settings > Authorized domains
- Add your domain (e.g., `localhost` or your production domain)

### "Missing or insufficient permissions"
- Check that your Firestore security rules are correctly set (Step 4)
- Verify you're signed in with an authenticated account

### Data not syncing
- Check your internet connection
- Open browser console (F12) and look for errors
- Verify your Firebase config in `.env` is correct

### App shows loading forever
- Check browser console for errors
- Verify Firebase project is active
- Check that all Firebase services (Auth, Firestore) are enabled

## Next Steps

Once set up, you can:
- Sign up Kris and Joda with their own accounts
- Each user can set their 1RMs and track PRs independently
- Data will automatically sync across all devices
- Works offline - changes sync when back online

## Security Best Practices

1. **Never share your `.env` file** - it contains your Firebase credentials
2. **Don't commit `.env` to git** - it's already in `.gitignore`
3. **Keep Firebase security rules strict** - users should only access their own data
4. **Use strong passwords** - especially for email/password authentication
5. **Enable 2FA on your Google account** - for extra security

## Production Deployment

When deploying to production:

1. Create a separate Firebase project for production
2. Update your `.env` file with production credentials
3. Add your production domain to Firebase authorized domains
4. Consider using environment-specific `.env` files (`.env.production`, `.env.development`)
5. Set up proper error monitoring (e.g., Sentry)

---

**That's it!** You should now have a fully functional cross-device workout tracker with Firebase synchronization.

If you encounter any issues, check the browser console for error messages or refer to the [Firebase Documentation](https://firebase.google.com/docs).
