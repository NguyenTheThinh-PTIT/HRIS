import axios, { type AxiosResponse } from 'axios';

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
  };
}

export const getScoreOfMonth = async (): Promise<AxiosResponse<ScoreOfMonth[]>> => {
  try {
    const response = await axios.get<ScoreOfMonth[]>(`${API_BASE_URL}/score/display/score_of_month`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error fetching score of the month:', error);
    throw error;
  }
};

export const getHistoryCalculateScore = async (startDate: string, endDate: string): Promise<AxiosResponse<HistoryRecord[]>> => {
  try {
    const response = await axios.get<HistoryRecord[]>(`${API_BASE_URL}/score/display/history_calculate_score/${startDate}/${endDate}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error fetching history calculate score:', error);
    throw error;
  }
};

export const getRankOfLastMonth = async (): Promise<AxiosResponse<RankRecord[]>> => {
  try {
    const response = await axios.get<RankRecord[]>(`${API_BASE_URL}/score/display/rank_of_last_month`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response;
  } catch (error) {
    console.error('Error fetching rank of last month:', error);
    throw error;
  }
};
