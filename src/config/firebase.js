
import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { toast } from "react-toastify";




const firebaseConfig = {
    apiKey: "AIzaSyBZgfwWFiza0CQ_O9TE_M0ryyQqARkerAA",
    authDomain: "chat-app-c7f7f.firebaseapp.com",
    projectId: "chat-app-c7f7f",
    storageBucket: "chat-app-c7f7f.appspot.com",
    messagingSenderId: "307737411265",
    appId: "1:307737411265:web:c905b66967ca45e911de40"
};  

// Initialize Firebase
const app = initializeApp(firebaseConfig);


const auth = getAuth(app);
const db = getFirestore(app);

const signup = async (username, email, password) => {
    try {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        const user = res.user;
        await setDoc(doc(db, "users", user.uid), {
            id: user.uid,
            username: username.toLowerCase(),
            email,
            name:"",
            avatar: "",
            bio: "Hey, There i am using chat app",
            lastSeen: Date.now()
        })
        await setDoc(doc(db, "chats", user.uid), {
           chatsData:[] 
        })

    } catch (error) {
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
}

const login = async (email, password) => {
    try {
        await signInWithEmailAndPassword(auth, email, password);

    } catch (error) {
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
}

const logout = async () => {
    try {
        await signOut(auth);

    } catch (error) {
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(" "));
    }
}
const resetPass = async (email) => {
    if (!email) {
        toast.error("Enter your Email");
        return null;
    }
    try {
        const userRef = collection(db,'users')
        const q = query(userRef, where("email", "==", email));
        const querySnap = await getDocs(q);
        if (!querySnap.empty) {
            await sendPasswordResetEmail(auth, email);
            toast.success("reset Email Sent")
        } else {
            toast.error("Email doesn't exist");
        }
    } catch (error) {
        console.error(error);
        toast.error(error.message);
    }
}
export  { signup, login, logout,auth,db,resetPass } 