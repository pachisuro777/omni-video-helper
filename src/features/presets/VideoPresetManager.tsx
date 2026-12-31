import { useEffect, useRef, useState } from 'react';
import type { ImageToVideoState, VideoBuilderState } from '../../types/video';
import {
  createVideoPresetId,
  exportI2VPresetsToJson,
  exportVideoPresetsToJson,
  parseImportedI2VPresets,
  parseImportedVideoPresets,
  type SavedI2VPreset,
  type SavedVideoPreset,
} from '../../utils/videoStorage';

type PresetTab = 'create' | 'image2video';

interface VideoPresetManagerProps {
  videoPresets: readonly SavedVideoPreset[];
  i2vPresets: readonly SavedI2VPreset[];
  currentVideoState: VideoBuilderState;
  currentI2VState: ImageToVideoState;
  onSaveVideoPreset: (preset: SavedVideoPreset) => void;
  onLoadVideoPreset: (state: VideoBuilderState) => void;
  onDeleteVideoPreset: (id: string) => void;
  onImportVideoPresets: (imported: SavedVideoPreset[]) => void;
  onSaveI2VPreset: (preset: SavedI2VPreset) => void;
  onLoadI2VPreset: (state: ImageToVideoState) => void;
  onDeleteI2VPreset: (id: string) => void;
  onImportI2VPresets: (imported: SavedI2VPreset[]) => void;
}

export function VideoPresetManager({
  videoPresets,
  i2vPresets,
  currentVideoState,
  currentI2VState,
  onSaveVideoPreset,
  onLoadVideoPreset,
  onDeleteVideoPreset,
  onImportVideoPresets,
  onSaveI2VPreset,
  onLoadI2VPreset,
  onDeleteI2VPreset,
  onImportI2VPresets,
}: VideoPresetManagerProps) {
  const [activeTab, setActiveTab] = useState<PresetTab>('create');
  const [presetName, setPresetName] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showStatus = (msg: string) => {
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    setStatusMessage(msg);
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, 3000);
  };

  const handleSave = () => {
    const trimmed = presetName.trim();
    if (!trimmed) {
      showStatus('プリセット名を入力してください。');
      return;
    }

    const base = {
      id: createVideoPresetId(),
      name: trimmed,
      createdAt: new Date().toLocaleDateString('ja-JP'),
    };

    if (activeTab === 'create') {
      onSaveVideoPreset({ ...base, state: { ...currentVideoState } });
    } else {
      onSaveI2VPreset({ ...base, state: { ...currentI2VState } });
    }

    setPresetName('');
    showStatus(`「${trimmed}」を保存しました。`);
  };

  const handleExport = () => {
    if (activeTab === 'create') {
      exportVideoPresetsToJson(videoPresets);
    } else {
      exportI2VPresetsToJson(i2vPresets);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      if (activeTab === 'create') {
        const imported = parseImportedVideoPresets(text);
        onImportVideoPresets(imported);
        showStatus(`${imported.length}件の新規動画プリセットを読み込みました。`);
      } else {
        const imported = parseImportedI2VPresets(text);
        onImportI2VPresets(imported);
        showStatus(`${imported.length}件の画像から動画プリセットを読み込みました。`);
      }
    } catch {
      showStatus('JSONの読み込みに失敗しました。対象タブとファイル形式を確認してください。');
    } finally {
      e.target.value = '';
    }
  };

  const currentList = activeTab === 'create' ? videoPresets : i2vPresets;

  return (
    <div className="card-section">
      <h2>マイプリセット管理</h2>

      <div className="preset-subtab-row">
        <button
          type="button"
          className={`choice-chip ${activeTab === 'create' ? 'selected' : ''}`}
          onClick={() => setActiveTab('create')}
        >
          新規動画ビルダー ({videoPresets.length})
        </button>
        <button
          type="button"
          className={`choice-chip ${activeTab === 'image2video' ? 'selected' : ''}`}
          onClick={() => setActiveTab('image2video')}
        >
          画像から動画 ({i2vPresets.length})
        </button>
      </div>

      <p className="section-note">
        {activeTab === 'create'
          ? '現在「新規動画ビルダー」で入力中のカメラワークや音声設定を保存・再利用できます。'
          : '現在「画像から動画」で入力中の動き・フレーム補間設定を保存・再利用できます。'}
      </p>

      <div className="preset-save-row">
        <input
          type="text"
          placeholder={
            activeTab === 'create'
              ? '例：シネマ夜景・追従ショット'
              : '例：Nano Bananaキャラ・微細モーション'
          }
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
        />
        <button
          type="button"
          className="preset-save-button"
          onClick={handleSave}
        >
          現在の設定を保存
        </button>
      </div>

      {statusMessage && <p className="preset-status">{statusMessage}</p>}

      <div className="preset-io-row">
        <button
          type="button"
          className="preset-io-button"
          disabled={currentList.length === 0}
          onClick={handleExport}
        >
          JSONで書き出し
        </button>
        <button
          type="button"
          className="preset-io-button"
          onClick={() => fileInputRef.current?.click()}
        >
          JSONから読み込み
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      {currentList.length === 0 ? (
        <p className="preset-empty">保存されたプリセットはまだありません。</p>
      ) : (
        <ul className="preset-list">
          {activeTab === 'create'
            ? videoPresets.map((preset) => (
                <li key={preset.id} className="preset-item">
                  <div className="preset-meta">
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-date">保存日: {preset.createdAt}</span>
                  </div>
                  <div className="preset-item-actions">
                    <button
                      type="button"
                      className="preset-load-button"
                      onClick={() => onLoadVideoPreset(preset.state)}
                    >
                      呼び出す
                    </button>
                    <button
                      type="button"
                      className="preset-delete-button"
                      onClick={() => onDeleteVideoPreset(preset.id)}
                    >
                      削除
                    </button>
                  </div>
                </li>
              ))
            : i2vPresets.map((preset) => (
                <li key={preset.id} className="preset-item">
                  <div className="preset-meta">
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-date">保存日: {preset.createdAt}</span>
                  </div>
                  <div className="preset-item-actions">
                    <button
                      type="button"
                      className="preset-load-button"
                      onClick={() => onLoadI2VPreset(preset.state)}
                    >
                      呼び出す
                    </button>
                    <button
                      type="button"
                      className="preset-delete-button"
                      onClick={() => onDeleteI2VPreset(preset.id)}
                    >
                      削除
                    </button>
                  </div>
                </li>
              ))}
        </ul>
      )}
    </div>
  );
}