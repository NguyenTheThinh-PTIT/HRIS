import { apiService } from '~/utils/api';

export interface TeamMember {
  userId: number;
  teamId: number;
  roleTeam: string; // Sửa từ role thành roleTeam để khớp với API backend
  jobDetail?: string;
  startDate?: string;
}

export interface TeamData {
  id?: number;
  name: string;
  description: string;
  status?: string;
}

export interface UpdateRoleData {
  userId: number;
  teamId: number;
  roleUpdate: string;
}

export interface KickMemberData {
  userId: number;
  teamId: number;
}

/**
 * Fetch all teams from the display endpoint
 * @returns Promise with teams array
 */
export const fetchTeams = async () => {
  try {
    const response = await apiService.get('/team/display/all');
    return response;
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }
};

/**
 * Fetch team details by team ID
 * @param teamId Team ID to fetch
 * @returns Promise with team details
 */
export const fetchTeamById = async (teamId: string) => {
  try {
    const response = await apiService.get(`/team/display/${teamId}`);
    return response;
  } catch (error) {
    console.error(`Error fetching team with ID ${teamId}:`, error);
    throw error;
  }
};

/**
 * Create a new team
 * @param teamData Team data to create
 * @returns Promise with created team details
 */
export const createTeam = async (teamData: TeamData) => {
  try {
    const response = await apiService.post('/team/create_team', teamData);
    return response;
  } catch (error) {
    console.error('Error creating team:', error);
    throw error;
  }
};

/**
 * Update an existing team
 * @param teamData Team data to update
 * @returns Promise with updated team details
 */
export const updateTeam = async (teamData: TeamData) => {
  try {
    const response = await apiService.put('/team/update_team', teamData);
    return response;
  } catch (error) {
    console.error('Error updating team:', error);
    throw error;
  }
};

/**
 * Fetch team members
 * @param teamId Team ID
 * @returns Promise with team members array
 */
export const fetchTeamMembers = async (teamId: string) => {
  try {
    const response = await apiService.get(`/team/display/${teamId}/members`);
    return response;
  } catch (error) {
    console.error('Error fetching team members:', error);
    throw error;
  }
};

/**
 * Add a user to a team
 * @param memberData User and team data
 * @returns Promise with added member details
 */
export const addMemberToTeam = async (memberData: TeamMember) => {
  try {
    const response = await apiService.post('/team/add_member_team', memberData);
    return response;
  } catch (error) {
    console.error('Error adding member to team:', error);
    throw error;
  }
};

/**
 * Update a team member's role
 * @param updateData Update data
 * @returns Promise with updated member details
 */
export const updateMemberRole = async (updateData: UpdateRoleData) => {
  try {
    const response = await apiService.put('/team/update_role', updateData);
    return response;
  } catch (error) {
    console.error('Error updating member role:', error);
    throw error;
  }
};

/**
 * Remove a member from a team
 * @param kickData User and team data to remove
 * @returns Promise with removal status
 */
export const removeMemberFromTeam = async (kickData: KickMemberData) => {
  try {
    const response = await apiService.put('/team/kick_member_team', kickData);
    return response;
  } catch (error) {
    console.error('Error removing member from team:', error);
    throw error;
  }
};

export const fetchMembersByTeamId = async (teamId: string) => {
  try {
    const response = await apiService.get(`/team/display/${teamId}`);
    return response;
  } catch (error) {
    console.error('Error fetching members by team ID:', error);
    throw error;
  }
}