import axios from 'axios';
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
    const response = await axios.get(`${API_URL}/team/display/all`);
    return response.data;
  },

  // Get team members by teamId
  getTeamMembers: async (teamId: number) => {
    const response = await axios.get(`${API_URL}/team/display/${teamId}`);
    return response.data;
  },

  // Create new team
  createTeam: async (data: CreateTeamRequest) => {
    const response = await axios.post(`${API_URL}/team/create_team`, data);
    return response.data;
  },

  // Update team
  updateTeam: async (data: UpdateTeamRequest) => {
    const response = await axios.put(`${API_URL}/team/update_team`, data);
    return response.data;
  },

  // Add member to team
  addMember: async (data: AddMemberRequest) => {
    const response = await axios.post(`${API_URL}/team/add_member_team`, data);
    return response.data;
  },

  // Kick member from team
  kickMember: async (userId: number, teamId: number) => {
    const response = await axios.put(`${API_URL}/team/kick_member_team`, {
      userId,
      teamId,
    });
    return response.data;
  },

  // Update member role
  updateRole: async (data: UpdateRoleRequest) => {
    const response = await axios.put(`${API_URL}/team/update_role`, data);
    return response.data;
  },
};

export default teamService;