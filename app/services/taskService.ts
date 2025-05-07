import { apiService } from '~/utils/api';
import { getAuthToken } from '~/utils/auth';

export interface TaskData {
  id?: number;
  taskName: string;
  description: String;
  startDate: string;
  endDate: string;
  confirmTime?: String;
  status: String;
  documentLink?: string;
  teamId: number;
  assignedToUserId?: number;
  assignedBy?: String;
  assignedTo?: String;
  remindSent: boolean
}

export interface ConfirmTaskDTO {
  taskId: number;
  status: 'accepted' | 'rejected' | 'completed' | 'not_completed';
}

/**
 * Create a new task
 * @param formData Form data with task information and optional file
 * @returns Promise with created task
 */
export const createTask = async (file: File, metadata: any) => {
    try {
        const response = await apiService.postFileWithJsonMetadata('/task/create_task', file, metadata);
        return response;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
}

/**
 * Fetch all tasks associated with current user (both assigned to and by)
 * @returns Promise with tasks array
 */
export const fetchAllUserTasks = async () => {
    try {
        const response = await apiService.get('/task/display/all');
        return response;
    } catch (error) {
        console.error('Error fetching all tasks:', error);
        throw error;
    }
}

/**
 * Fetch tasks assigned to current user
 * @returns Promise with assigned tasks array
 */
export const fetchAssignedTasks = async () => {
    try {
        const response = await apiService.get('/task/display/assignee');
        return response;
    } catch (error) {
        console.error('Error fetching assigned tasks:', error);
        throw error;
    }
}

/**
 * Fetch tasks created by current user
 * @returns Promise with created tasks array
 */
export const fetchCreatedTasks = async () => {
    try {
        const response = await apiService.get('/task/display/assignor');
        return response;
    } catch (error) {
        console.error('Error fetching created tasks:', error);
        throw error;
    }
}

/**
 * Fetch a task by ID
 * @param taskId Task ID to fetch
 * @returns Promise with task details
 */
export const fetchTaskById = async (taskId: number | string) => {
    try {
        const response = await apiService.get(`/task/display/` + taskId);
        return response;
    } catch (error) {
        console.error(`Error fetching task with ID ${taskId}:`, error);
        throw error;
    }
}

/**
 * Confirm task (accept or reject) by assignee
 * @param data Confirmation data with status
 * @returns Promise with confirmation result
 */
export const confirmTask = async (data: ConfirmTaskDTO) => {
    try {
        const response = await apiService.put('/task/confirm_task', data);
        return response;
    } catch (error) {
        console.error('Error confirming task:', error);
        throw error;
    }
}

/**
 * Confirm task completion (completed or not_completed) by assigner
 * @param data Completion data with status
 * @returns Promise with completion result
 */
export const confirmTaskCompletion = async (data: ConfirmTaskDTO) => {
    try {
        const response = await apiService.put('/task/confirm_completed_task', data);
        return response;
    } catch (error) {
        console.error('Error confirming task completion:', error);
        throw error;
    }
}

/**
 * Cancel a task assignment
 * @param taskId Task ID to cancel
 * @returns Promise with cancellation result
 */
export const cancelTask = async (taskId: number) => {
    try {
        const response = await apiService.delete(`/task/cancel/${taskId}`);
        return response;
    } catch (error) {
        console.error('Error cancelling task:', error);
        throw error;
    }
}