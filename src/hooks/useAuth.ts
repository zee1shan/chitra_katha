import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../firebase/initiliseFirebase";

const useAuth = () => {
    const [user, setUser] = useState<User
        | null>(null);
    const [loading, setLoading] = useState(true);


    const provider = new GoogleAuthProvider();

    const signInWithGoogle = async () => {
        setLoading(true);

        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Google sign-in error:", error);
            setLoading(false);
        }
    };

    const signOutUser = async () => {
        await signOut(auth);
    };


    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth
            , (currentUser) => {
                setUser(currentUser);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    return { user, loading, signInWithGoogle, signOutUser };
}

export default useAuth;