import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { VideoHelpModal } from './components/VideoHelpModal';
import {
  VIDEO_ASPECT_RATIOS,
  VIDEO_CATEGORY_LABELS,
  VIDEO_DURATIONS,
  VIDEO_OPTIONS,
  VIDEO_SAMPLE_TEMPLATES,
} from './data/videoOptions';
import { VideoPresetManager } from './features/presets/VideoPresetManager';
import type {
  ImageToVideoState,
  ImageToVideoSubMode,
  VideoBuilderState,
  VideoDurationOption,
  VideoEditState,
  VideoEditSubMode,
  VideoVisualCategory,
} from './types/video';
import {
  loadVideoCopyHistory,
  pushVideoCopyHistory,
  saveVideoCopyHistory,
  type VideoCopyHistoryItem,
} from './utils/videoHistoryStorage';
import {
  buildImageToVideoPrompt,
  buildVideoEditPrompt,
  buildVideoPrompt,
} from './utils/videoPromptBuilder';
import {
  loadI2VPresets,
  loadVideoPresets,
  saveI2VPresets,
  saveVideoPresets,
  type SavedI2VPreset,
  type SavedVideoPreset,
} from './utils/videoStorage';

type Mode = 'create' | 'image2video' | 'edit' | 'presets';

const VISUAL_CATEGORIES: readonly VideoVisualCategory[] = [
  'style',
  'cameraMove',
  'lighting',
  'tempo',
];

const INITIAL_VIDEO_STATE: VideoBuilderState = {
  subject: '',
  location: '',
  actionFlow: '',
  styleId: null,
  cameraMoveId: null,
  lightingId: null,
  tempoId: null,
  aspectRatio: '16:9',
  duration: '8s',
  loopMode: false,
  ambientAudio: '',
  bgmAudio: '',
  dialogue: '',
  noMusic: false,
  extraNotes: '',
};

const INITIAL_IMAGE_TO_VIDEO_STATE: ImageToVideoState = {
  subMode: 'start_frame',
  keepElements: '',
  motionInstruction: '',
  transitionNote: '',
  cameraMoveId: null,
  motionStrength: 'natural',
  audioNote: '',
  aspectRatio: '16:9',
  duration: '8s',
  loopMode: false,
};

const INITIAL_VIDEO_EDIT_STATE: VideoEditState = {
  subMode: 'extend',
  extendNextAction: '',
  extendCameraChange: '',
  modifyKeep: '',
  modifyChange: '',
  strictPreserve: true,
  audioAdjustment: '',
};

const CAMERA_MOVE_OPTIONS = VIDEO_OPTIONS.filter(
  (opt) => opt.category === 'cameraMove'
);

function App() {
  const [mode, setMode] = useState<Mode>('create');
  const [videoState, setVideoState] =
    useState<VideoBuilderState>(INITIAL_VIDEO_STATE);
  const [i2vState, setI2vState] = useState<ImageToVideoState>(
    INITIAL_IMAGE_TO_VIDEO_STATE
  );
  const [editState, setEditState] = useState<VideoEditState>(
    INITIAL_VIDEO_EDIT_STATE
  );
  const [videoPresets, setVideoPresets] = useState<SavedVideoPreset[]>(() =>
    loadVideoPresets()
  );
  const [i2vPresets, setI2vPresets] = useState<SavedI2VPreset[]>(() =>
    loadI2VPresets()
  );
  const [copyHistory, setCopyHistory] = useState<VideoCopyHistoryItem[]>(() =>
    loadVideoCopyHistory()
  );
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [manualPrompt, setManualPrompt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveVideoPresets(videoPresets);
  }, [videoPresets]);

  useEffect(() => {
    saveI2VPresets(i2vPresets);
  }, [i2vPresets]);

  useEffect(() => {
    saveVideoCopyHistory(copyHistory);
  }, [copyHistory]);

  const result = useMemo(() => {
    if (mode === 'image2video') {
      return buildImageToVideoPrompt(i2vState);
    }
    if (mode === 'edit') {
      return buildVideoEditPrompt(editState);
    }
    return buildVideoPrompt(videoState);
  }, [mode, videoState, i2vState, editState]);

  const isManualEditing = manualPrompt !== null;
  const displayPrompt = isManualEditing ? manualPrompt : result.prompt;
  const canCopy = displayPrompt.trim().length > 0;

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setManualPrompt(null);
  };

  const handleVisualToggle = (category: VideoVisualCategory, optionId: string) => {
    const keyMap: Record<
      VideoVisualCategory,
      keyof Pick<
        VideoBuilderState,
        'styleId' | 'cameraMoveId' | 'lightingId' | 'tempoId'
      >
    > = {
      style: 'styleId',
      cameraMove: 'cameraMoveId',
      lighting: 'lightingId',
      tempo: 'tempoId',
    };
    const key = keyMap[category];
    setVideoState((prev) => ({
      ...prev,
      [key]: prev[key] === optionId ? null : optionId,
    }));
  };

  const getSelectedVisualId = (category: VideoVisualCategory): string | null => {
    switch (category) {
      case 'style':
        return videoState.styleId;
      case 'cameraMove':
        return videoState.cameraMoveId;
      case 'lighting':
        return videoState.lightingId;
      case 'tempo':
        return videoState.tempoId;
    }
  };

  // 新規動画プリセット操作
  const handleSaveVideoPreset = (preset: SavedVideoPreset) => {
    setVideoPresets((prev) => [preset, ...prev]);
  };

  const handleLoadVideoPreset = (state: VideoBuilderState) => {
    setVideoState({ ...INITIAL_VIDEO_STATE, ...state });
    setManualPrompt(null);
    setMode('create');
  };

  const handleDeleteVideoPreset = (id: string) => {
    setVideoPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportVideoPresets = (imported: SavedVideoPreset[]) => {
    setVideoPresets((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const uniqueNew = imported.filter((p) => !existingIds.has(p.id));
      return [...uniqueNew, ...prev];
    });
  };

  // 画像から動画プリセット操作
  const handleSaveI2VPreset = (preset: SavedI2VPreset) => {
    setI2vPresets((prev) => [preset, ...prev]);
  };

  const handleLoadI2VPreset = (state: ImageToVideoState) => {
    setI2vState({ ...INITIAL_IMAGE_TO_VIDEO_STATE, ...state });
    setManualPrompt(null);
    setMode('image2video');
  };

  const handleDeleteI2VPreset = (id: string) => {
    setI2vPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleImportI2VPresets = (imported: SavedI2VPreset[]) => {
    setI2vPresets((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const uniqueNew = imported.filter((p) => !existingIds.has(p.id));
      return [...uniqueNew, ...prev];
    });
  };

  const handleCopy = async () => {
    if (!canCopy) return;

    try {
      await navigator.clipboard.writeText(displayPrompt);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = displayPrompt;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    const modeLabel =
      mode === 'edit'
        ? editState.subMode === 'extend'
          ? '動画延長'
          : '部分修正'
        : {
            create: '新規動画',
            image2video: '画像から動画',
            presets: 'プリセット',
          }[mode];

    setCopyHistory((prev) =>
      pushVideoCopyHistory(prev, modeLabel, displayPrompt)
    );

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleReset = () => {
    if (mode === 'presets') return;

    if (mode === 'image2video') {
      setI2vState(INITIAL_IMAGE_TO_VIDEO_STATE);
    } else if (mode === 'edit') {
      setEditState(INITIAL_VIDEO_EDIT_STATE);
    } else {
      setVideoState(INITIAL_VIDEO_STATE);
    }
    setManualPrompt(null);
    setCopied(false);
  };

  const currentAspectRatio =
    mode === 'image2video' ? i2vState.aspectRatio : videoState.aspectRatio;
  const totalPresetCount = videoPresets.length + i2vPresets.length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-top">
          <h1>Gemini Omni 動画プロンプト補助ツール</h1>
          <div className="output-header-actions">
            <a
              className="suite-link-button"
              href="https://pachisuro777.github.io/nano-banana-helper/"
              target="_blank"
              rel="noopener noreferrer"
            >
              画像ツール（Nano Banana）↗
            </a>
            <a
              className="suite-link-button"
              href="https://pachisuro777.github.io/lyria-music-helper/"
              target="_blank"
              rel="noreferrer"
             >
               音楽 ↗
             </a>
            <button
              type="button"
              className="help-button"
              onClick={() => setIsHelpOpen(true)}
            >
              ？ 使い方・コツ
            </button>
          </div>
        </div>
        <p className="subtitle">
          動き・カメラワーク・音声を選ぶだけで、Gemini Omni 向けの自然な動画生成プロンプトを作成します。
        </p>
      </header>

      <nav className="tab-bar" aria-label="モード切替">
        <button
          type="button"
          className={`tab-button ${mode === 'create' ? 'active' : ''}`}
          onClick={() => handleModeChange('create')}
        >
          新規動画ビルダー
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'image2video' ? 'active' : ''}`}
          onClick={() => handleModeChange('image2video')}
        >
          画像から動画
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'edit' ? 'active' : ''}`}
          onClick={() => handleModeChange('edit')}
        >
          延長・修正
        </button>
        <button
          type="button"
          className={`tab-button ${mode === 'presets' ? 'active' : ''}`}
          onClick={() => handleModeChange('presets')}
        >
          マイプリセット ({totalPresetCount})
        </button>
      </nav>

      <main className="main-layout">
        <section className="form-column">
          {mode === 'create' ? (
            <>
              {/* 0. ワンクリックお試しサンプル */}
              <div className="sample-bar">
                <div className="sample-bar-header">
                  <span className="sample-bar-title">
                    まずはお試し（サンプル入力）
                  </span>
                  <span className="sample-bar-sub">
                    クリックでフォームに自動入力されます
                  </span>
                </div>
                <div className="sample-chip-row">
                  {VIDEO_SAMPLE_TEMPLATES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      className="sample-chip"
                      onClick={() => {
                        setVideoState({
                          ...INITIAL_VIDEO_STATE,
                          ...sample.state,
                        });
                        setManualPrompt(null);
                        setCopied(false);
                      }}
                    >
                      <span className="sample-chip-badge">{sample.badge}</span>
                      <span>{sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. 基本シーンと時間経過 */}
              <div className="card-section">
                <h2>1. シーンと時間経過・動きを入力</h2>
                <div className="field-group">
                  <label htmlFor="v-subject">主役・被写体（必須）</label>
                  <input
                    id="v-subject"
                    type="text"
                    placeholder="例：淹れたてのホットコーヒー、透明な傘を持つ20代の女性"
                    value={videoState.subject}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        subject: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="v-location">場所・環境（任意）</label>
                  <input
                    id="v-location"
                    type="text"
                    placeholder="例：朝の光が差し込むカフェの窓際、雨上がりの夜の交差点"
                    value={videoState.location}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="v-action">
                    時間経過・動き（アクション／推奨）
                  </label>
                  <textarea
                    id="v-action"
                    rows={3}
                    placeholder="例：湯気がゆっくり立ち上り、窓の外の木漏れ日がテーブルの上でかすかに揺れる"
                    value={videoState.actionFlow}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        actionFlow: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {/* 2. 映像スタイル・カメラワーク・光・テンポ */}
              <div className="card-section">
                <h2>2. 映像・カメラワークを選ぶ（任意・再クリックで解除）</h2>
                {VISUAL_CATEGORIES.map((category) => {
                  const options = VIDEO_OPTIONS.filter(
                    (opt) => opt.category === category
                  );
                  const selectedId = getSelectedVisualId(category);

                  return (
                    <div key={category} className="visual-group">
                      <h3>{VIDEO_CATEGORY_LABELS[category]}</h3>
                      <div className="option-grid">
                        {options.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`option-card ${
                              selectedId === opt.id ? 'selected' : ''
                            }`}
                            onClick={() => handleVisualToggle(category, opt.id)}
                          >
                            <span className="option-title">{opt.label}</span>
                            <span className="option-hint">{opt.hint}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3. 音声・サウンド設定 */}
              <div className="card-section">
                <h2>3. 音声・サウンド設定（ネイティブ音声向け）</h2>
                <p className="section-note">
                  Gemini Omni は映像と同時に音声も生成します。無音・環境音のみにしたい場合は明記すると意図しないBGMを防げます。
                </p>

                <div className="field-group">
                  <label htmlFor="v-ambient">環境音・効果音（任意）</label>
                  <input
                    id="v-ambient"
                    type="text"
                    placeholder="例：静かなカフェの環境音、濡れた路面を歩く足音、薪が爆ぜる音"
                    value={videoState.ambientAudio}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        ambientAudio: e.target.value,
                      }))
                    }
                  />
                </div>

                <label className="checkbox-row" style={{ marginBottom: '12px' }}>
                  <input
                    type="checkbox"
                    checked={videoState.noMusic}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        noMusic: e.target.checked,
                      }))
                    }
                  />
                  <span>BGM・音楽を入れない（現場の環境音のみにする）</span>
                </label>

                {!videoState.noMusic && (
                  <div className="field-group">
                    <label htmlFor="v-bgm">BGM・音楽（任意）</label>
                    <input
                      id="v-bgm"
                      type="text"
                      placeholder="例：落ち着いたアコースティックギター、壮大なシネマティックBGM"
                      value={videoState.bgmAudio}
                      onChange={(e) =>
                        setVideoState((prev) => ({
                          ...prev,
                          bgmAudio: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}

                <div className="field-group">
                  <label htmlFor="v-dialogue">セリフ・ナレーション（任意）</label>
                  <input
                    id="v-dialogue"
                    type="text"
                    placeholder="例：『おはようございます、今日もいい天気ですね』"
                    value={videoState.dialogue}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        dialogue: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {/* 4. 比率・長さ・ループ・補足 */}
              <div className="card-section">
                <h2>4. 比率・長さ・ループ・補足</h2>
                <div className="two-col-fields">
                  <div className="field-group">
                    <label>動画の比率</label>
                    <div className="ratio-row">
                      {VIDEO_ASPECT_RATIOS.map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          className={`ratio-button ${
                            videoState.aspectRatio === ratio ? 'selected' : ''
                          }`}
                          onClick={() =>
                            setVideoState((prev) => ({
                              ...prev,
                              aspectRatio: ratio,
                            }))
                          }
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="v-duration">動画の長さ</label>
                    <select
                      id="v-duration"
                      value={videoState.duration}
                      onChange={(e) =>
                        setVideoState((prev) => ({
                          ...prev,
                          duration: e.target.value as VideoDurationOption,
                        }))
                      }
                    >
                      {VIDEO_DURATIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {currentAspectRatio === '1:1' && (
                  <p className="warning-inline">
                    ※ Gemini Omni の公式仕様では主に 16:9 / 9:16 がサポート対象です。1:1 でエラーが出る場合は 16:9 または 9:16 を選択してください。
                  </p>
                )}

                <label className="checkbox-row" style={{ marginBottom: '12px' }}>
                  <input
                    type="checkbox"
                    checked={videoState.loopMode}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        loopMode: e.target.checked,
                      }))
                    }
                  />
                  <span>シームレスループ動画（アニメーションGIF向け）にする</span>
                </label>

                <div className="field-group">
                  <label htmlFor="v-extra">その他のこだわり（任意）</label>
                  <textarea
                    id="v-extra"
                    rows={2}
                    placeholder="例：ワンカットでカット割りなし、被写界深度は浅く背景をぼかす"
                    value={videoState.extraNotes}
                    onChange={(e) =>
                      setVideoState((prev) => ({
                        ...prev,
                        extraNotes: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </>
          ) : mode === 'image2video' ? (
            /* タブ2：画像から動画 */
            <>
              <div className="card-section">
                <h2>1. 画像の使い方を選ぶ</h2>
                <div className="preset-subtab-row">
                  {(
                    [
                      ['start_frame', '開始フレーム（1枚を動かす）'],
                      ['first_last', '最初＋最後フレーム（2枚を繋ぐ）'],
                      ['subject_ref', '参照画像ガイド（キャラ・背景維持）'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`choice-chip ${
                        i2vState.subMode === val ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setI2vState((prev) => ({
                          ...prev,
                          subMode: val as ImageToVideoSubMode,
                        }));
                        setManualPrompt(null);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p className="section-note">
                  Nano Banana で作成した静止画を Gemini へ添付して動画化するためのプロンプトを作成します。
                </p>
              </div>

              <div className="card-section">
                <h2>2. 動き・維持要素の指定</h2>
                <div className="field-group">
                  <label htmlFor="i2v-keep">維持したい要素（任意）</label>
                  <input
                    id="i2v-keep"
                    type="text"
                    placeholder="例：人物の顔立ち・髪型・服装、カフェの背景"
                    value={i2vState.keepElements}
                    onChange={(e) =>
                      setI2vState((prev) => ({
                        ...prev,
                        keepElements: e.target.value,
                      }))
                    }
                  />
                </div>

                {i2vState.subMode === 'first_last' && (
                  <div className="field-group">
                    <label htmlFor="i2v-transition">
                      1枚目→2枚目への繋ぎ方（推奨）
                    </label>
                    <textarea
                      id="i2v-transition"
                      rows={2}
                      placeholder="例：人物がゆっくり振り向きながら、背景が昼から夕暮れへ滑らかに変化する"
                      value={i2vState.transitionNote}
                      onChange={(e) =>
                        setI2vState((prev) => ({
                          ...prev,
                          transitionNote: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}

                <div className="field-group">
                  <label htmlFor="i2v-motion">動かしたい内容（必須）</label>
                  <textarea
                    id="i2v-motion"
                    rows={3}
                    placeholder="例：風に吹かれて髪と服の裾が揺れ、ゆっくり微笑みながらカップを持ち上げる"
                    value={i2vState.motionInstruction}
                    onChange={(e) =>
                      setI2vState((prev) => ({
                        ...prev,
                        motionInstruction: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="field-group">
                  <label>動きの強さ</label>
                  <div className="preset-subtab-row">
                    {(
                      [
                        ['subtle', '控えめ（微細な動き）'],
                        ['natural', '自然（標準）'],
                        ['dynamic', 'ダイナミック（大きく動く）'],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        className={`choice-chip ${
                          i2vState.motionStrength === val ? 'selected' : ''
                        }`}
                        onClick={() =>
                          setI2vState((prev) => ({
                            ...prev,
                            motionStrength: val,
                          }))
                        }
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field-group">
                  <label>カメラワーク（任意・再クリックで解除）</label>
                  <div className="option-grid">
                    {CAMERA_MOVE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`option-card ${
                          i2vState.cameraMoveId === opt.id ? 'selected' : ''
                        }`}
                        onClick={() =>
                          setI2vState((prev) => ({
                            ...prev,
                            cameraMoveId:
                              prev.cameraMoveId === opt.id ? null : opt.id,
                          }))
                        }
                      >
                        <span className="option-title">{opt.label}</span>
                        <span className="option-hint">{opt.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card-section">
                <h2>3. 音声・比率・長さ</h2>
                <div className="field-group">
                  <label htmlFor="i2v-audio">追加したい音声・環境音（任意）</label>
                  <input
                    id="i2v-audio"
                    type="text"
                    placeholder="例：穏やかな風の音と鳥のさえずり、音楽なし"
                    value={i2vState.audioNote}
                    onChange={(e) =>
                      setI2vState((prev) => ({
                        ...prev,
                        audioNote: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="two-col-fields">
                  <div className="field-group">
                    <label>動画の比率</label>
                    <div className="ratio-row">
                      {VIDEO_ASPECT_RATIOS.map((ratio) => (
                        <button
                          key={ratio}
                          type="button"
                          className={`ratio-button ${
                            i2vState.aspectRatio === ratio ? 'selected' : ''
                          }`}
                          onClick={() =>
                            setI2vState((prev) => ({
                              ...prev,
                              aspectRatio: ratio,
                            }))
                          }
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field-group">
                    <label htmlFor="i2v-duration">動画の長さ</label>
                    <select
                      id="i2v-duration"
                      value={i2vState.duration}
                      onChange={(e) =>
                        setI2vState((prev) => ({
                          ...prev,
                          duration: e.target.value as VideoDurationOption,
                        }))
                      }
                    >
                      {VIDEO_DURATIONS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {i2vState.aspectRatio === '1:1' && (
                  <p className="warning-inline">
                    ※ Gemini Omni の公式仕様では主に 16:9 / 9:16 がサポート対象です。
                  </p>
                )}

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={i2vState.loopMode}
                    onChange={(e) =>
                      setI2vState((prev) => ({
                        ...prev,
                        loopMode: e.target.checked,
                      }))
                    }
                  />
                  <span>シームレスループ動画にする</span>
                </label>
              </div>
            </>
          ) : mode === 'edit' ? (
            /* タブ3：延長・修正 */
            <>
              <div className="card-section">
                <h2>1. 編集モードの選択</h2>
                <div className="preset-subtab-row">
                  {(
                    [
                      ['extend', '動画の延長（続きを作る）'],
                      ['modify', '動画の部分修正（要素・光・音を変更）'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`choice-chip ${
                        editState.subMode === val ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setEditState((prev) => ({
                          ...prev,
                          subMode: val as VideoEditSubMode,
                        }));
                        setManualPrompt(null);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {editState.subMode === 'extend' ? (
                <div className="card-section">
                  <h2>2. 続きの展開を指定</h2>
                  <div className="field-group">
                    <label htmlFor="ext-action">
                      次に起きる出来事・動き（必須）
                    </label>
                    <textarea
                      id="ext-action"
                      rows={3}
                      placeholder="例：女性がカフェのドアを開けて外へ出て、朝の光の中を歩き出す"
                      value={editState.extendNextAction}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          extendNextAction: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="ext-cam">カメラの動きの変化（任意）</label>
                    <input
                      id="ext-cam"
                      type="text"
                      placeholder="例：そのまま後ろから追従し、最後にゆっくり上空へ引く"
                      value={editState.extendCameraChange}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          extendCameraChange: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="ext-audio">音声の続き・変化（任意）</label>
                    <input
                      id="ext-audio"
                      type="text"
                      placeholder="例：ドアのベルが鳴り、外の街の環境音へ自然に切り替わる"
                      value={editState.audioAdjustment}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          audioAdjustment: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="card-section">
                  <h2>2. 部分修正の内容を指定</h2>
                  <div className="field-group">
                    <label htmlFor="mod-keep">そのまま残す要素（任意）</label>
                    <input
                      id="mod-keep"
                      type="text"
                      placeholder="例：人物の顔立ちと歩く動き、カメラの軌跡"
                      value={editState.modifyKeep}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          modifyKeep: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="mod-change">映像の変更内容（必須）</label>
                    <textarea
                      id="mod-change"
                      rows={3}
                      placeholder="例：天候を晴れから小雨に変え、路面に水たまりと反射を追加する"
                      value={editState.modifyChange}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          modifyChange: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="mod-audio">音声の変更内容（任意）</label>
                    <input
                      id="mod-audio"
                      type="text"
                      placeholder="例：静かな雨音を追加し、BGMの音量を下げる"
                      value={editState.audioAdjustment}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          audioAdjustment: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={editState.strictPreserve}
                      onChange={(e) =>
                        setEditState((prev) => ({
                          ...prev,
                          strictPreserve: e.target.checked,
                        }))
                      }
                    />
                    <span>
                      指定箇所以外（人物・動きの流れ・構図）を変更しない指示を強める
                    </span>
                  </label>
                </div>
              )}
            </>
          ) : (
            /* タブ4：マイプリセット管理 */
            <VideoPresetManager
              videoPresets={videoPresets}
              i2vPresets={i2vPresets}
              currentVideoState={videoState}
              currentI2VState={i2vState}
              onSaveVideoPreset={handleSaveVideoPreset}
              onLoadVideoPreset={handleLoadVideoPreset}
              onDeleteVideoPreset={handleDeleteVideoPreset}
              onImportVideoPresets={handleImportVideoPresets}
              onSaveI2VPreset={handleSaveI2VPreset}
              onLoadI2VPreset={handleLoadI2VPreset}
              onDeleteI2VPreset={handleDeleteI2VPreset}
              onImportI2VPresets={handleImportI2VPresets}
            />
          )}
        </section>

        {/* 右カラム：プロンプト出力＆コピー履歴 */}
        <aside className="output-column">
          <div className="output-card">
            <div className="output-header">
              <div className="output-title-group">
                <h2>生成されたプロンプト</h2>
                {isManualEditing && (
                  <span className="manual-badge">手動編集中</span>
                )}
              </div>
              <div className="output-header-actions">
                {isManualEditing && (
                  <button
                    type="button"
                    className="sync-button"
                    onClick={() => setManualPrompt(null)}
                  >
                    フォームに戻す
                  </button>
                )}
                {mode !== 'presets' && (
                  <button
                    type="button"
                    className="reset-button"
                    onClick={handleReset}
                  >
                    リセット
                  </button>
                )}
              </div>
            </div>

            {isManualEditing && (
              <p className="manual-notice">
                手動編集中のため左フォームの変更は反映されません。再度連動させるには「フォームに戻す」を押してください。
              </p>
            )}

            <textarea
              className={`prompt-preview ${isManualEditing ? 'is-manual' : ''}`}
              rows={10}
              value={displayPrompt}
              onChange={(e) => setManualPrompt(e.target.value)}
              placeholder="左側の必須項目を入力すると、ここに Gemini Omni 向けの動画プロンプトが自動生成されます（直接編集も可能）。"
            />

            {!isManualEditing && result.hints.length > 0 && (
              <ul className="hint-list">
                {result.hints.map((hint, index) => (
                  <li key={index}>{hint}</li>
                ))}
              </ul>
            )}

            <div className="action-buttons">
              <button
                type="button"
                className="primary-button"
                disabled={!canCopy}
                onClick={handleCopy}
              >
                {copied ? 'コピーしました！' : 'プロンプトをコピー'}
              </button>

              <a
                className="secondary-button"
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
              >
                Geminiを開いて貼り付ける ↗
              </a>
            </div>

            <p className="notice-text">
              ※ Gemini Omni で生成された動画には、AI生成を示す電子透かし（SynthID）が含まれます。
            </p>
          </div>

          {copyHistory.length > 0 && (
            <details className="accordion-section history-section">
              <summary className="accordion-summary">
                コピー履歴（直近 {copyHistory.length}件）
              </summary>
              <div className="accordion-body">
                <div className="history-toolbar">
                  <span className="history-note">クリックでプレビューへ復元</span>
                  <button
                    type="button"
                    className="reset-button"
                    onClick={() => setCopyHistory([])}
                  >
                    履歴を全消去
                  </button>
                </div>
                <ul className="history-list">
                  {copyHistory.map((item) => (
                    <li key={item.id} className="history-item">
                      <button
                        type="button"
                        className="history-item-button"
                        onClick={() => {
                          setManualPrompt(item.prompt);
                          setCopied(false);
                        }}
                      >
                        <span className="history-meta">
                          <span className="sample-chip-badge">
                            {item.modeLabel}
                          </span>
                          <span>{item.copiedAt}</span>
                        </span>
                        <span className="history-preview">
                          {item.prompt.slice(0, 64)}
                          {item.prompt.length > 64 ? '…' : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          )}
        </aside>
      </main>

      <VideoHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}

export default App;