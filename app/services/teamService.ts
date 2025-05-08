import { apiService } from '../utils/api';
import { API_URL } from '../config';

export interface Team {
  id: number;
  name: string;
  description: string;
  status: string;
}

export interface TeamMember {
  id: number;
  startDate: string;
  jobDetail: string;
  roleTeam: string;
  status: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    avatarUrl: string;
  };
}

export interface CreateTeamRequest {
  name: string;
  description: string;
}

export interface UpdateTeamRequest {
  id: number;
  name: string;
  description: string;
  status: string;
}

export interface AddMemberRequest {
  userId: number;
  teamId: number;
  jobDetail: string;
  startDate: string;
  role: string;
}

export interface UpdateRoleRequest {
  userId: number;
  teamId: number;
  roleUpdate: string;
}

const teamService = {
  // Get all teams
  getAllTeams: async () => {
    const response = await apiService.get(`/team/display/all`);
    return response;
  },

  // Get team members by teamId
  getTeamMembers: async (teamId: number) => {
    const response = await apiService.get(`/team/display/${teamId}`);
    return response;
  },

  // Create new team
  createTeam: async (data: CreateTeamRequest) => {
    const response = await apiService.post(`/team/create_team`, data);
    return response;
  },

  // Update team
  updateTeam: async (data: UpdateTeamRequest) => {
    const response = await apiService.put(`/team/update_team`, data);
    return response;
  },

  // Add member to team
  addMember: async (data: AddMemberRequest) => {
    const response = await apiService.post(`/team/add_member_team`, data);
    return response;
  },

  // Kick member from team
  kickMember: async (data: {userId: number, teamId: number}) => {
    const response = await apiService.put(`/team/kick_member_team`, data);
    return response;
  },

  // Update member role
  updateRole: async (data: UpdateRoleRequest) => {
    const response = await apiService.put(`/team/update_role`, data);
    return response;
  },
};

export default teamService;