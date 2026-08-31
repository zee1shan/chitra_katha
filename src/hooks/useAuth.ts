import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../firebase/initiliseFirebase";

const useAuth = () => {
    const [user, setUser] = useState<User
        | null>(null);
    const [loading, setLoading] = useState(true);


    const provider = new GoogleAuthProvider();

    const signInWithGoogle = () => {
        setLoading(false);

        signInWithPopup(auth, provider)
            .then((result) => {
                // You can now access the user info
                console.log("Google User:", result.user);
                setUser(user);
                setLoading(false);


            })
            .catch((error) => {
                console.error("Google sign-in error:", error.message);
                setLoading(false);

            });
    };


    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth
            , (user) => {
                setUser(user);
                setLoading(false);
            });

        return () => unsubscribe();
    }, []);

    return { user, loading, signInWithGoogle };
}

export default useAuth;