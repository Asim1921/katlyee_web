import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth";
import { getSecondaryFirebaseApp } from "./firebase/config";

const SECONDARY_APP_NAME = "StaffProvisioner";

/** Creates Auth user without signing out the admin session. */
export async function createStaffAuthUser(
  email: string,
  password: string,
): Promise<string> {
  const app = getSecondaryFirebaseApp(SECONDARY_APP_NAME);
  const auth = getAuth(app);
  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    const uid = cred.user.uid;
    if (!uid) throw new Error("Account was not created.");
    return uid;
  } finally {
    await signOut(auth);
  }
}
