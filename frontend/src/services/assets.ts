import { api } from './api';
import type { Asset, AssetCategory, AssetPayload, AssetStatus } from '../types';

export interface AssetFilters { search?: string; status?: AssetStatus | ''; category?: AssetCategory | '' }

export const assetService = {
  list: (f: AssetFilters = {}) => {
    const params: Record<string, string> = {};
    if (f.search) params.search = f.search;
    if (f.status) params.status = f.status;
    if (f.category) params.category = f.category;
    return api.get<Asset[]>('/api/assets', { params }).then((r) => r.data);
  },
  create: (p: AssetPayload) => api.post<Asset>('/api/assets', p).then((r) => r.data),
  update: (id: number, p: AssetPayload) => api.put<Asset>(`/api/assets/${id}`, p).then((r) => r.data),
  remove: (id: number) => api.delete(`/api/assets/${id}`).then(() => undefined),
};
