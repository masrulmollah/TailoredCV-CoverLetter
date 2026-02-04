
export interface FileData {
  base64: string;
  mimeType: string;
  name: string;
}

export interface TailorResponse {
  cv: string;
  coverLetter: string;
  analysis: string;
}

export enum Step {
  UPLOAD_CV,
  JOB_DETAILS,
  GENERATING,
  RESULTS
}
