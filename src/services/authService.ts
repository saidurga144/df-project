import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  User,
  UserCredential,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber: string;
  role: 'admin' | 'investigator' | 'analyst';
  department: string;
  badgeNumber: string;
  createdAt: string;
  lastLogin: string;
  isActive: boolean;
}

export interface SignUpData {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
  phoneNumber: string;
}

export interface SignInData {
  email: string;
  password: string;
}

class AuthService {
  // Sign up new user
  async signUp(userData: SignUpData): Promise<UserCredential> {
    const { email, password, confirmPassword, displayName, phoneNumber } = userData;
    
    // Validate passwords match
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }
    
    // Validate password strength
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }
    
    // Validate Indian phone number format
    const phoneRegex = /^[6-9]\d{9}$/; // Indian mobile numbers start with 6-9 and have 10 digits
    if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ''))) {
      throw new Error('Please enter a valid Indian mobile number (10 digits starting with 6-9)');
    }
    

    
    try {
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update user profile
      await updateProfile(user, {
        displayName: displayName
      });
      
      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        displayName: displayName,
        phoneNumber: `+91${phoneNumber.replace(/\s+/g, '')}`, // Add +91 prefix and remove spaces
        role: 'analyst', // Default role
        department: 'General', // Default department
        badgeNumber: 'N/A', // Default badge number
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        isActive: true
      };
      
      await setDoc(doc(db, 'users', user.uid), userProfile);
      
      // Send email verification
      await sendEmailVerification(user);
      
      return userCredential;
    } catch (error: any) {
      // Handle Firebase auth errors
      switch (error.code) {
        case 'auth/email-already-in-use':
          throw new Error('An account with this email already exists');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address');
        case 'auth/weak-password':
          throw new Error('Password is too weak. Please use a stronger password');
        default:
          throw new Error(error.message || 'Failed to create account');
      }
    }
  }
  
  // Sign in user
  async signIn(userData: SignInData): Promise<UserCredential> {
    const { email, password } = userData;
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Update last login time asynchronously (non-blocking)
      this.updateLastLogin(userCredential.user.uid).catch(error => {
        console.warn('Failed to update last login time:', error);
      });
      
      return userCredential;
    } catch (error: any) {
      // Handle Firebase auth errors
      switch (error.code) {
        case 'auth/user-not-found':
          throw new Error('Invalid credentials, please signup first');
        case 'auth/wrong-password':
          throw new Error('Invalid credentials, please signup first');
        case 'auth/invalid-credential':
          throw new Error('Invalid credentials, please signup first');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address');
        case 'auth/user-disabled':
          throw new Error('This account has been disabled');
        case 'auth/too-many-requests':
          throw new Error('Too many failed attempts. Please try again later');
        default:
          throw new Error('Invalid credentials, please signup first');
      }
    }
  }
  
  // Sign out user
  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to sign out');
    }
  }
  
  // Get user profile
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data() as UserProfile;
      }
      return null;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get user profile');
    }
  }
  
  // Reset password
  async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      switch (error.code) {
        case 'auth/user-not-found':
          throw new Error('No account found with this email address');
        case 'auth/invalid-email':
          throw new Error('Please enter a valid email address');
        default:
          throw new Error(error.message || 'Failed to send reset email');
      }
    }
  }
  
  // Get current user
  getCurrentUser(): User | null {
    return auth.currentUser;
  }
  
  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!auth.currentUser;
  }
  
  // Update last login time (non-blocking helper method)
  private async updateLastLogin(uid: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        lastLogin: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      // Silently fail - this is not critical for login functionality
      console.warn('Failed to update last login time:', error);
    }
  }
}

export const authService = new AuthService();
export default authService;