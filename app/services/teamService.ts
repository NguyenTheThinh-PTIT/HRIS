import { apiService } from '~/utils/api';

/**
 * Fetch all teams
 * @returns Promise with teams array
 */
export const fetchTeams = async () => {
  try {
    const response = await apiService.get('/team/all');
    return response;
  } catch (error) {
    console.error('Error fetching teams:', error);
    throw error;
  }
};

/**
 * Create a new team
 * @param teamData Team data to create
 * @returns Promise with created team details
 */
export const createTeam = async (teamData: any) => {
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
 * @param teamId Team ID to update
 * @param teamData Updated team data
 * @returns Promise with updated team details
 */
export const updateTeam = async (teamId: string, teamData: any) => {
  try {
    const response = await apiService.put(`/team/update/${teamId}`, teamData);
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
    const response = await apiService.get(`/team/members/${teamId}`);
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
export const addMemberToTeam = async (memberData: {
  userId: string;
  teamId: string;
  role: string;
  jobDetail?: string;
  startDate?: string;
}) => {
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
export const updateMemberRole = async (updateData: {
  userTeamId: string;
  role: string;
  jobDetail?: string;
}) => {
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
 * @param userTeamId User-Team relationship ID
 * @returns Promise with removal status
 */
export const removeMemberFromTeam = async (userTeamId: string) => {
  try {
    const response = await apiService.put('/team/remove_member', { userTeamId });
    return response;
  } catch (error) {
    console.error('Error removing member from team:', error);
    throw error;
  }
};