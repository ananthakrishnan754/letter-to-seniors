// Core application logic for Letters to Seniors
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { db } from "./firebase.js";

/**
 * Fetch all seniors from Firestore
 * @returns {Promise<Array>} List of senior objects
 */
export async function getAllSeniors() {
    try {
        const q = query(collection(db, "seniors"));
        const querySnapshot = await getDocs(q);
        const seniors = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // In-memory sort by created_at desc (handles missing/null timestamps)
        return seniors.sort((a, b) => {
            const timeA = a.created_at?.toMillis() || 0;
            const timeB = b.created_at?.toMillis() || 0;
            return timeB - timeA;
        });
    } catch (error) {
        console.error("Error fetching seniors:", error);
        return [];
    }
}

/**
 * Add a new senior to Firestore
 * @param {string} name - Senior name
 * @returns {Promise<string|null>} New doc id or null
 */
export async function addSenior(name) {
    if (!name.trim()) return null;
    try {
        const docRef = await addDoc(collection(db, "seniors"), {
            name: name.trim(),
            created_at: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding senior:", error);
        return null;
    }
}

/**
 * Get a specific senior by ID
 * @param {string} id - Senior ID
 */
export async function getSeniorById(id) {
    try {
        const docRef = doc(db, "seniors", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() };
        }
        return null;
    } catch (error) {
        console.error("Error fetching senior:", error);
        return null;
    }
}

/**
 * Save a note for a senior
 * @param {Object} noteData - { senior_id, message, sender_name, is_anonymous }
 */
export async function addNote(noteData) {
    if (!noteData.message.trim()) throw new Error("Message cannot be empty");
    try {
        const docRef = await addDoc(collection(db, "notes"), {
            ...noteData,
            created_at: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding note:", error);
        throw error;
    }
}

/**
 * Fetch notes for a specific senior
 * @param {string} seniorId 
 * @returns {Promise<Array>} List of notes
 */
export async function getNotesBySenior(seniorId) {
    try {
        const q = query(
            collection(db, "notes"),
            where("senior_id", "==", seniorId)
        );
        const querySnapshot = await getDocs(q);
        const notes = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // In-memory sort by created_at desc
        return notes.sort((a, b) => {
            const timeA = a.created_at?.toMillis() || 0;
            const timeB = b.created_at?.toMillis() || 0;
            return timeB - timeA;
        });
    } catch (error) {
        console.error("Error fetching notes:", error);
        return [];
    }
}
