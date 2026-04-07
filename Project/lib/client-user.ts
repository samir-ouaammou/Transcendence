


export interface CurrentUser {
  id: string;
  username?: string | null;
  name?: string | null;
  email?: string;
  image?: string | null;
  isAdmin?: boolean;
}

export async function fetchCurrentUser(): Promise<CurrentUser | null> {
  try {
    const res = await fetch("/api/auth/me", {
      credentials: "include",
    });
    
    if (!res.ok) {
      return null;
    }
    
    const user = await res.json();
    return user;
  } catch (error) {
    console.error("Failed to fetch current user:", error);
    return null;
  }
}
