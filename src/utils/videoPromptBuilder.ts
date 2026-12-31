import { VIDEO_OPTIONS } from '../data/videoOptions';
import type {
  BuiltVideoPromptResult,
  ImageToVideoState,
  VideoAspectRatio,
  VideoBuilderState,
  VideoDurationOption,
  VideoEditState,
} from '../types/video';

const ASPECT_LABELS: Record<VideoAspectRatio, string> = {
  '16:9': '横長（16:9）',
  '9:16': '縦長（9:16・ショート動画向け）',
  '1:1': '正方形（1:1）',
};

const DURATION_LABELS: Record<VideoDurationOption, string> = {
  '5s': '約5秒',
  '8s': '約8秒',
  '10s': '約10秒',
  '15s': '約15秒',
};

const MOTION_STRENGTH_LABELS: Record<
  ImageToVideoState['motionStrength'],
  string
> = {
  subtle: '控えめで繊細な動き（元の構図を大きく崩さない）',
  natural: '自然で滑らかな動き',
  dynamic: 'ダイナミックで躍動感のある大きな動き',
};

const norm = (s: string): string | null => {
  const t = s.trim();
  return t.length > 0 ? t : null;
};

const pickOption = (id: string | null): string | null => {
  if (!id) return null;
  return VIDEO_OPTIONS.find((opt) => opt.id === id)?.promptPhrase ?? null;
};

/**
 * 1. 新規動画ビルダー（Text-to-Video）
 */
export function buildVideoPrompt(
  state: VideoBuilderState
): BuiltVideoPromptResult {
  const subject = norm(state.subject);
  const location = norm(state.location);
  const actionFlow = norm(state.actionFlow);
  const hints: string[] = [];

  if (!subject) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「主役・被写体」を入力すると動画プロンプトが自動生成されます。'],
    };
  }

  const lines: string[] = [];

  // 1. シーン概要
  const sceneParts: string[] = [];
  if (location) sceneParts.push(`${location}で`);
  sceneParts.push(subject);
  lines.push(
    `${sceneParts.join('、')}を主役にした${DURATION_LABELS[state.duration]}の動画を作成してください。`
  );

  // 2. 時間経過・動き（アクション）
  if (actionFlow) {
    lines.push(`時間経過と動き：${actionFlow}。`);
  } else {
    hints.push(
      '「動き・時間経過」を具体的に書くと、静止画的にならず自然な動画になります。'
    );
  }

  // 3. 映像スタイル・カメラ・光・テンポ
  const visualParts = [
    pickOption(state.styleId),
    pickOption(state.cameraMoveId),
    pickOption(state.lightingId),
    pickOption(state.tempoId),
  ].filter((v): v is string => v !== null);

  if (visualParts.length > 0) {
    lines.push(`映像・カメラ演出：${visualParts.join('、')}。`);
  }

  // 4. 音声・サウンド（ネイティブ音声生成向け）
  const audioParts: string[] = [];
  const ambient = norm(state.ambientAudio);
  const bgm = norm(state.bgmAudio);
  const dialogue = norm(state.dialogue);

  if (ambient) audioParts.push(`環境音・効果音は「${ambient}」`);
  if (state.noMusic) {
    audioParts.push('BGMや音楽は入れず、リアルな現場音・環境音のみにする');
  } else if (bgm) {
    audioParts.push(`BGMは「${bgm}」`);
  }
  if (dialogue) audioParts.push(`セリフ・ナレーション：「${dialogue}」`);

  if (audioParts.length > 0) {
    lines.push(`音声・サウンド：${audioParts.join('、')}。`);
  } else {
    hints.push(
      'Gemini Omni はネイティブ音声生成に対応しています。環境音やBGMを指定すると臨場感が上がります。'
    );
  }

  // 5. ループ指定
  if (state.loopMode) {
    lines.push(
      'ループ仕様：最初と最後のフレームが違和感なく滑らかに繋がるシームレスなループ動画（アニメーションGIF向け）にしてください。'
    );
  }

  // 6. 補足
  const extra = norm(state.extraNotes);
  if (extra) {
    lines.push(`追加のこだわり：${extra}`);
  }

  // 7. 比率
  lines.push(`動画の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints,
  };
}

/**
 * 2. 画像から動画（Image-to-Video / フレーム補間 / 参照ガイド）
 */
export function buildImageToVideoPrompt(
  state: ImageToVideoState
): BuiltVideoPromptResult {
  const motion = norm(state.motionInstruction);
  const keep = norm(state.keepElements);
  const transition = norm(state.transitionNote);
  const audio = norm(state.audioNote);
  const hints: string[] = [];

  if (!motion && !transition) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「動かしたい内容」または「繋ぎ方の指示」を入力してください。'],
    };
  }

  const lines: string[] = [];

  if (state.subMode === 'first_last') {
    lines.push(
      `添付した1枚目の画像を開始フレーム、2枚目の画像を終了フレームとして、2枚の間を自然かつ滑らかに繋ぐ${DURATION_LABELS[state.duration]}の動画を作成してください。`
    );
    if (transition) {
      lines.push(`変化・トランジションの過程：${transition}。`);
    }
    if (state.duration === '15s') {
      hints.push(
        '最初＋最後フレーム補間は最大10秒までの対応となる場合があります。エラー時は「約10秒」以下へ変更してください。'
      );
    }
    hints.push(
      'Geminiへ貼り付ける際は、1枚目（開始画像）→2枚目（終了画像）の順で添付してください。'
    );
  } else if (state.subMode === 'subject_ref') {
    lines.push(
      `添付した参照画像（最大6枚まで対応）に写っている人物・被写体・世界観の一貫性を維持したまま、新しいシーンの${DURATION_LABELS[state.duration]}の動画を作成してください。`
    );
    hints.push(
      'Nano Banana 等で作成したキャラクター画像や背景画像を添付して送信してください。'
    );
  } else {
    lines.push(
      `添付した画像を開始フレームとして、自然に動き出す${DURATION_LABELS[state.duration]}の動画を作成してください。`
    );
    hints.push(
      'Geminiへ貼り付ける際は、元となる画像を1枚添付してから送信してください。'
    );
  }

  if (keep) {
    lines.push(`維持する要素：${keep}は元の画像のまま一貫性を維持してください。`);
  }
  if (motion) {
    lines.push(`動きの指示：${motion}。`);
  }

  const cam = pickOption(state.cameraMoveId);
  const motionMeta = [
    `動きの強さは${MOTION_STRENGTH_LABELS[state.motionStrength]}`,
    cam,
  ].filter((v): v is string => v !== null);
  lines.push(`カメラ・動きの調整：${motionMeta.join('、')}。`);

  if (audio) {
    lines.push(`音声・サウンド：${audio}。`);
  }
  if (state.loopMode) {
    lines.push(
      'ループ仕様：最初と最後が滑らかに繋がるシームレスループにしてください。'
    );
  }

  lines.push(`動画の比率は${ASPECT_LABELS[state.aspectRatio]}にしてください。`);

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints,
  };
}

/**
 * 3. 動画の延長・部分修正（マルチターン編集向け）
 */
export function buildVideoEditPrompt(
  state: VideoEditState
): BuiltVideoPromptResult {
  const hints: string[] = [];
  const lines: string[] = [];

  if (state.subMode === 'extend') {
    const nextAction = norm(state.extendNextAction);
    const camChange = norm(state.extendCameraChange);
    const audio = norm(state.audioAdjustment);

    if (!nextAction) {
      return {
        prompt: '',
        isReady: false,
        hints: ['「続きの展開（次に起きること）」を入力してください。'],
      };
    }

    lines.push(
      '直前の動画の最後のフレームから途切れなく繋がるように、シーンを自然に延長してください。'
    );
    lines.push(`続きの展開：${nextAction}。`);
    if (camChange) {
      lines.push(`カメラの動きの変化：${camChange}。`);
    }
    if (audio) {
      lines.push(`音声の続き・変化：${audio}。`);
    }
    lines.push(
      '重要：人物の外見・服装・照明・背景の連続性を維持したまま延長してください。'
    );
    hints.push(
      'Geminiで動画を生成した直後のチャットにそのまま貼り付けて送信してください。'
    );

    return {
      prompt: lines.join('\n'),
      isReady: true,
      hints,
    };
  }

  // 部分修正モード
  const keep = norm(state.modifyKeep);
  const change = norm(state.modifyChange);
  const audio = norm(state.audioAdjustment);

  if (!change && !audio) {
    return {
      prompt: '',
      isReady: false,
      hints: ['「変更・修正したい内容」または「音声の調整」を入力してください。'],
    };
  }

  if (keep) {
    lines.push(`元の動画の「${keep}」はそのまま維持してください。`);
  }
  if (change) {
    lines.push(`映像の変更内容：${change}。`);
  }
  if (audio) {
    lines.push(`音声の変更内容：${audio}。`);
  }
  if (state.strictPreserve) {
    lines.push(
      '重要：上記で指定した変更箇所以外（人物の顔立ち・動きの流れ・基本構図）は変更せず、シーンの一貫性を維持してください。'
    );
  }
  hints.push(
    'Gemini Omni は対話で段階的に修正できます。1回の修正は1〜2点に絞ると安定します。'
  );

  return {
    prompt: lines.join('\n'),
    isReady: true,
    hints,
  };
}