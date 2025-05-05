import { apiService } from '~/utils/api';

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
 * @param teamData Team data to create (name, description)
 * @returns Promise with created team details
 */
export const createTeam = async (teamData: {
  name: string;
  description: string;
}) => {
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
 * @param teamData Team data to update (id, name, description, status)
 * @returns Promise with updated team details
 */
export const updateTeam = async (teamData: {
  id: number;
  name: string;
  description: string;
  status: string;
}) => {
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
    const response = await apiService.get(`/team/members/${teamId}`);
    return response;
  } catch (error) {
    console.error('Error fetching team members:', error);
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

/**
 * Add a user to a team
 * @param memberData User and team data
 * @returns Promise with added member details
 */
export const addMemberToTeam = async (memberData: {
  userId: number | string;
  teamId: number | string;
  jobDetail?: string;
  startDate?: string;
  role?: string;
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
  userId: number | string;
  teamId: number | string;
  roleUpdate: string;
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
 * @param kickData User and team data to remove
 * @returns Promise with removal status
 */
export const removeMemberFromTeam = async (kickData: {
  userId: number | string;
  teamId: number | string;
}) => {
  try {
    const response = await apiService.put('/team/kick_member_team', kickData);
    return response;
  } catch (error) {
    console.error('Error removing member from team:', error);
    throw error;
  }
};