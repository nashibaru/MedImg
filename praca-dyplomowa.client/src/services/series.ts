import type { PublicSeries, Instance } from './seriesType';
import { api } from './ApiClient';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7198';

export const fetchPublicSeries = async (): Promise<PublicSeries[]> => {
    const response = await api.get('/contributions/series/public');
    console.log('Public series:', response.data);
    return response.data.map((data: any) => ({
        seriesId: data.seriesId,
        studyDescription: data.studyDescription,
        seriesDescription: data.seriesDescription,
        modality: data.modality,
        thumbnailUrl: `${API_BASE_URL}${data.thumbnailUrl}`,
        instances: data.instances,
        rows: data.rows,
        columns: data.columns,
        bitsAllocated: data.bitsAllocated,
        numberOfFrames: data.numberOfFrames,
        photometricInterpretation: data.photometricInterpretation,
        imageOrientation: data.imageOrientation
    }));
};

export const fetchMyInstances = async (): Promise<Instance[]> => {
    const response = await api.get('/contributions/instances?mine=true');
    console.log('My instances:', response.data);
    return response.data.map((data: any) => ({
        instanceId: data.instanceId,
        seriesId: data.seriesId,
        studyDescription: data.studyDescription,
        seriesDescription: data.seriesDescription,
        modality: data.modality,
        thumbnailUrl: `${API_BASE_URL}${data.thumbnailUrl}`,
        isPrivate: data.isPrivate,
        canBePublic: data.canBePublic,
    }));
};

export const checkInstance = async (sopInstanceId: string): Promise<any> => {
    const response = await api.get(`/contributions/instances/check?sopInstanceId=${sopInstanceId}`);
    return response.data;
};

export const downloadSeriesArchive = async (seriesId: string): Promise<void> => {
    await api.get(`/dicom/series/${seriesId}/archive`);
};

export const downloadInstance = async (instanceId: string): Promise<void> => {
    await api.get(`/dicom/download/${instanceId}/file`);
};

export const updateInstancePrivacy = async (instanceId: string, isPrivate: boolean): Promise<void> => {
    await api.patch(`/contributions/instances/${instanceId}`, { isPrivate });
};

export const deleteInstance = async (instanceId: string): Promise<void> => {
    await api.delete(`/contributions/instances/${instanceId}`);
};

export const uploadFile = async (file: File, isPrivate: boolean, sopInstanceUid?: string): Promise<{ instanceId: string; seriesId: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPrivate', String(isPrivate));
    if (sopInstanceUid) formData.append('sopInstanceUid', sopInstanceUid);
    const response = await api.post('/dicom/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const createBinding = async (data: { instanceId: string; seriesId: string; isPrivate: boolean; sopInstanceUid?: string }): Promise<void> => {
    await api.post('/contributions/bindings', data);
};