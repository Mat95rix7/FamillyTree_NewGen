export interface UserProfileRecord {
  id: string;
  username?: string | null
  email: string | null;
  role: "admin" | "user";
  isActive: boolean;
}

export interface ProfileRepo {
  findById(userId: string): Promise<UserProfileRecord | null>;
}