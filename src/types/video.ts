export type VideoAspectRatio = '16:9' | '9:16' | '1:1';

export type VideoDurationOption = '5s' | '8s' | '10s' | '15s';

export type ImageToVideoSubMode = 'start_frame' | 'first_last' | 'subject_ref';

export type VideoEditSubMode = 'extend' | 'modify';

export type VideoVisualCategory =
  | 'style'
  | 'cameraMove'
  | 'lighting'
  | 'tempo';

export interface VideoOption {
  id: string;
  category: VideoVisualCategory;
  label: string;
  hint: string;
  promptPhrase: string;
}

export interface VideoBuilderState {
  subject: string;
  location: string;
  actionFlow: string; // 時間経過による動き・変化
  styleId: string | null;
  cameraMoveId: string | null;
  lightingId: string | null;
  tempoId: string | null;
  aspectRatio: VideoAspectRatio;
  duration: VideoDurationOption;
  loopMode: boolean;
  ambientAudio: string; // 環境音・効果音
  bgmAudio: string; // BGM・音楽
  dialogue: string; // セリフ・ナレーション
  noMusic: boolean; // 音楽なし（リアルな環境音のみ）
  extraNotes: string;
}

export interface ImageToVideoState {
  subMode: ImageToVideoSubMode;
  keepElements: string;
  motionInstruction: string;
  transitionNote: string; // first_last 用の繋ぎ方
  cameraMoveId: string | null;
  motionStrength: 'subtle' | 'natural' | 'dynamic';
  audioNote: string;
  aspectRatio: VideoAspectRatio;
  duration: VideoDurationOption;
  loopMode: boolean;
}

export interface VideoEditState {
  subMode: VideoEditSubMode;
  extendNextAction: string;
  extendCameraChange: string;
  modifyKeep: string;
  modifyChange: string;
  strictPreserve: boolean;
  audioAdjustment: string;
}

export interface VideoSampleTemplate {
  id: string;
  badge: string;
  label: string;
  state: Partial<VideoBuilderState>;
}

export interface BuiltVideoPromptResult {
  prompt: string;
  isReady: boolean;
  hints: string[];
}