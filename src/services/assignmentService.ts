import { collection, addDoc, updateDoc, doc, serverTimestamp, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { type DecodedAssignment } from './gemini';

export interface SavedAssignment extends DecodedAssignment {
  id: string;
  userId: string;
  originalInstructions: string;
  checkedItems: string[];
  completed: boolean;
  createdAt: any;
  updatedAt?: any;
}

const COLLECTION_NAME = 'assignments';

export async function saveAssignment(instructions: string, decoded: DecodedAssignment): Promise<string> {
  if (!auth.currentUser) throw new Error("Must be signed in to save assignments.");

  const path = COLLECTION_NAME;
  try {
    const docRef = await addDoc(collection(db, path), {
      userId: auth.currentUser.uid,
      originalInstructions: instructions,
      actualGoal: decoded.actualGoal || "",
      steps: decoded.steps || [],
      estimatedTime: decoded.estimatedTime || "",
      rubricItems: decoded.rubricItems || [],
      checkedItems: [],
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log("Assignment saved successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Full save error:", error);
    handleFirestoreError(error, OperationType.CREATE, path);
    return ""; // Unreachable due to error being thrown
  }
}

export async function updateAssignmentProgress(id: string, checkedItems: string[], completed: boolean) {
  const path = `${COLLECTION_NAME}/${id}`;
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      checkedItems,
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getUserAssignments(): Promise<SavedAssignment[]> {
  if (!auth.currentUser) return [];
  
  const path = COLLECTION_NAME;
  try {
    const q = query(
      collection(db, path),
      where("userId", "==", auth.currentUser.uid)
    );
    const querySnapshot = await getDocs(q);
    const assignments = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as SavedAssignment[];
    
    // Sort locally to avoid needing a composite index
    return assignments.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}
