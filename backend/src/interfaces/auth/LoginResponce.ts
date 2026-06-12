export interface LoginResponse {
  accessToken: string;

  user: {
    id: number;
    username: string;
    email: string;
    role: string;
    profileImage?: string | null;
  };
}