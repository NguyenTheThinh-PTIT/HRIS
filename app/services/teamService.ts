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

const teamService = {  // Get all teams
  getAllTeams: async () => {
    try {
      console.log('Fetching all teams...');
      const response = await apiService.get(`/team/display/all`);
      console.log('API response for all teams:', response);
      return response;
    } catch (error) {
      console.error('Error fetching all teams:', error);
      throw error;
    }
  },
  // Get a team by ID
  getTeamById: async (teamId: number | string) => {
    try {
      console.log(`Fetching team with ID: ${teamId}`);
      const response = await apiService.get(`/team/display/team/${teamId}`);
      console.log('API response for team details:', response);
      return response;
    } catch (error) {
      console.error(`Error fetching team with ID ${teamId}:`, error);
      throw error;
    }
  },

  // Get team members by teamId
  getTeamMembers: async (teamId: number) => {
    try {
      console.log(`Fetching team members for team ID: ${teamId}`);
      const response = await apiService.get(`/team/display/${teamId}`);
      console.log('API response for team members:', response);
      return response;
    } catch (error) {
      console.error(`Error fetching team members for team ID ${teamId}:`, error);
      throw error;
    }
  },
  // Create new team
  createTeam: async (data: CreateTeamRequest) => {
    try {
      console.log('Creating new team with data:', data);
      const response = await apiService.post(`/team/create_team`, data);
      console.log('API response for team creation:', response);
      return response;
    } catch (error) {
      console.error('Error creating team:', error);
      throw error;
    }
  },

  // Update team
  updateTeam: async (data: UpdateTeamRequest) => {
    try {
      console.log('Updating team with data:', data);
      const response = await apiService.put(`/team/update_team`, data);
      console.log('API response for team update:', response);
      return response;
    } catch (error) {
      console.error(`Error updating team with ID ${data.id}:`, error);
      throw error;
    }
  },

  // Add member to team
  addMember: async (data: AddMemberRequest) => {
    const response = await apiService.post(`/team/add_member_team`, data);
    return response;
  },
  // Kick member from team
  kickMember: async (data: {userId: number, teamId: number}) => {
    // Call the endpoint with the correct structure
    console.log('Kicking member with data:', data);
    const response = await apiService.put(`/team/kick_member_team`, data);
    console.log('API response for kick member:', response);
    return response;
  },

  // Update member role
  updateRole: async (data: UpdateRoleRequest) => {
    const response = await apiService.put(`/team/update_role`, data);
    return response;
  },
};

export default teamService;