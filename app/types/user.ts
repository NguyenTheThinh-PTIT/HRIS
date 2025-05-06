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

// Interface định nghĩa cấu trúc dữ liệu User từ API
export interface User {
  id: number;
  fullName: string;
  email: string;
  studentCode: string;
  birthDate: string;
  sex: string;
  numberPhone: string;
  workplace: string;
  maritalStatus: string;
  nation: string;
  religion: string;
  originalPlace: string;
  currentResidence: string;
  interest: string;
  favoriteColor: string;
  favoriteFood: string;
  avatarUrl: string;
  status: string;
  isDelete: number;
  roles: string[];
  userTeamEntities: UserTeamEntity[];
}

// Interface cho thông tin đội nhóm của người dùng
export interface UserTeamEntity {
  createdAt: string;
  updatedAt: string;
  id: number;
  startDate: string;
  jobDetail: string;
  roleTeam: string;
  status: string;
}

// Enum cho trạng thái hôn nhân
export enum MaritalStatus {
  SINGLE = "Độc thân",
  MARRIED = "Đã kết hôn",
  DIVORCED = "Ly hôn"
}

// Enum cho giới tính
export enum Gender {
  MALE = "Nam",
  FEMALE = "Nữ",
  OTHER = "Khác"
}