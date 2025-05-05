import { apiService } from '~/utils/api';
import { getAuthToken } from '~/utils/auth';

export const createTask = async (formData: any) => {
    try {
        const response = await apiService.postFormData('/task/create', formData)
        return response;
    } catch (error) {
        console.error('Error creating task:', error);
        throw error;
    }
}