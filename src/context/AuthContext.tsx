import { 
  createContext, 
  useContext, 
  useEffect, 
  useState, 
  ReactNode 
} from 'react';
import { 
  onAuthStateChanged, 
  User, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  wishlist: string[];
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Check if user exists in Firestore, or create if not
        const userRef = doc(db, 'users', user.uid);
        try {
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            const isRootAdmin = user.email === 'asraf222999@gmail.com';
            const userData = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: isRootAdmin ? 'admin' : 'customer',
              wishlist: [],
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString()
            };
            try {
              await setDoc(userRef, userData);
              setWishlist([]);
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
            }
            setIsAdmin(isRootAdmin);
          } else {
            const data = userSnap.data();
            setIsAdmin(data?.role === 'admin' || user.email === 'asraf222999@gmail.com');
            setWishlist(data?.wishlist || []);
            
            // Sync last login
            await updateDoc(userRef, { lastLogin: new Date().toISOString() });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setIsAdmin(false);
        setWishlist([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast.success("Signed in successfully!");
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        toast.error("Sign-in window was closed before completion. Please try again.");
      } else if (error.code === 'auth/cancelled-popup-request') {
        // This can happen if multiple popups are opened
        toast.error("A sign-in process is already in progress.");
      } else {
        toast.error("Failed to sign in. Please try again.");
        console.error("Error signing in with Google", error);
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const toggleWishlist = async (productId: string) => {
    if (!user) {
      toast.error("Please sign in to manage your wishlist.");
      return;
    }

    const isAdded = wishlist.includes(productId);
    const userRef = doc(db, 'users', user.uid);

    try {
      if (isAdded) {
        await updateDoc(userRef, {
          wishlist: arrayRemove(productId)
        });
        setWishlist(prev => prev.filter(id => id !== productId));
        toast.success("Removed from wishlist");
      } else {
        await updateDoc(userRef, {
          wishlist: arrayUnion(productId)
        });
        setWishlist(prev => [...prev, productId]);
        toast.success("Added to wishlist");
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      toast.error("Failed to update wishlist");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, wishlist, signInWithGoogle, logout, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
