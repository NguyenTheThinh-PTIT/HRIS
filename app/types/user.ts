// User related types

// Interface for user data in tables and forms
export interface UserData {
  key: string;
  id: string;
  name: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  joinDate: string;
  status: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  isDeleted: boolean;
  role: String[];
}