import axios, { type AxiosResponse } from 'axios';
import { getAuthToken } from '~/utils/auth';

const API_BASE_URL = 'http://localhost:8080';

export interface ScoreOfMonth {
  id: number;
  month: string;
  scoreMonth: number;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryRecord {
  createdAt: string;
  plusScore: number;
  minusScore: number;
  reason: string;
}

export interface RankRecord {
  id: number;
  scoreMonth: number;
  user: {
    fullName: string;
    email?: string;
  };
}

// Hàm helper để lấy token
const getAuthHeader = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getScoreOfMonth = async (): Promise<ScoreOfMonth[]> => {
  try {
    const response = await axios.get<ScoreOfMonth[]>(
      `${API_BASE_URL}/score/display/score_of_month`,
      {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching monthly scores:', error);
    throw error;
  }
};

export const getHistoryCalculateScore = async (
  startDate: string,
  endDate: string
): Promise<AxiosResponse<HistoryRecord[]>> => {
  try {
    const response = await axios.get<HistoryRecord[]>(
      `${API_BASE_URL}/score/display/history_calculate_score/${startDate}/${endDate}`,
      {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      }
    );
    return response;
  } catch (error) {
    console.error('Error fetching history calculate score:', error);
    throw error;
  }
};

export const getRankOfLastMonth = async (): Promise<AxiosResponse<RankRecord[]>> => {
  try {
    const response = await axios.get<RankRecord[]>(
      `${API_BASE_URL}/score/display/rank_of_last_month`,
      {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      }
    );
    return response;
  } catch (error) {
    console.error('Error fetching rank of last month:', error);
    throw error;
  }
};
