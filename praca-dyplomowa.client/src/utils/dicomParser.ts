import { dicomTagDictionary } from '../services/DicomDictionary';
import dicomParser from 'dicom-parser';

export default async function parseDicomFile(file: File): Promise<Record<string, string>> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const arrayBuffer = e.target?.result;
            if (!arrayBuffer || typeof arrayBuffer === 'string') {
                reject('Invalid file');
                return;
            }
            try {
                const byteArray = new Uint8Array(arrayBuffer);
                const dataSet = dicomParser.parseDicom(byteArray);
                const tags: Record<string, string> = {};

                if (dataSet.elements) {
                    Object.keys(dataSet.elements).forEach(tag => {
                        try {
                            const cleanTag = tag.substring(1).toUpperCase();
                            const tagName = dicomTagDictionary[cleanTag] || tag;
                            let value: string;

                            try {
                                const stringValue = dataSet.string(tag);
                                value = stringValue !== undefined ? stringValue : '[empty]';
                            } catch { value = '[binary]'; }
                            tags[tagName] = value;
                        } catch (e) { console.warn(`Tag ${tag} error:`, e); }
                    });
                }
                resolve(tags);
            } catch (error) { reject(error); }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
    });
};