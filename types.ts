export interface MemeText {
  id: string;
  content: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
  isDragging?: boolean;
}

export interface Template {
  id: string;
  url: string;
  name: string;
}

export interface GeneratedCaption {
  text: string;
}

export enum ViewState {
  UPLOAD = 'UPLOAD',
  EDITOR = 'EDITOR'
}
