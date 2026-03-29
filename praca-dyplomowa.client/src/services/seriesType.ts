export interface PublicSeries {
    seriesId: string;
    studyDescription: string;
    seriesDescription: string;
    modality: string;
    bodyPart: string;
    //patientSex: string;
    thumbnailUrl: string;
    dicomTags: Record<string, string>;
    instances: PublicInstance[];
    rows?: string;
    columns?: string;
    bitsAllocated?: string;
    numberOfFrames?: string;
    photometricInterpretation?: string;
    imageOrientation?: string;
}

export interface PublicInstance {
    sopInstanceUID: string;
    instanceId: string;
}

export interface Instance {
    sopInstanceUid: string;
    instanceId: string;
    seriesId: string;
    studyDescription: string;
    seriesDescription: string;
    modality: string;
    bodyPart: string;
    //patientSex: string;
    thumbnailUrl: string;
    isPrivate: boolean;
    canBePublic: boolean;
}