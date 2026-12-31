import type {
  VideoAspectRatio,
  VideoDurationOption,
  VideoOption,
  VideoSampleTemplate,
  VideoVisualCategory,
} from '../types/video';

export const VIDEO_ASPECT_RATIOS: readonly VideoAspectRatio[] = [
  '16:9',
  '9:16',
  '1:1',
];

export const VIDEO_DURATIONS: readonly {
  value: VideoDurationOption;
  label: string;
}[] = [
  { value: '5s', label: '約5秒（ショート）' },
  { value: '8s', label: '約8秒（標準）' },
  { value: '10s', label: '約10秒（定番・補間上限）' },
  { value: '15s', label: '約15秒（長尺・ストーリー）' },
];

export const VIDEO_CATEGORY_LABELS: Record<VideoVisualCategory, string> = {
  style: '映像スタイル・質感',
  cameraMove: 'カメラワーク（動き）',
  lighting: '光・時間帯・色調',
  tempo: '動きのテンポ・演出',
};

export const VIDEO_OPTIONS: readonly VideoOption[] = [
  // --- 映像スタイル ---
  {
    id: 'vstyle_cinema',
    category: 'style',
    label: 'シネマティック実写',
    hint: '映画のような被写界深度と自然な物理挙動',
    promptPhrase:
      '映画用のシネマカメラで撮影したようなリアルな実写映像で、自然な物理挙動と豊かな階調を描写',
  },
  {
    id: 'vstyle_doc',
    category: 'style',
    label: 'ドキュメンタリー・手持ち風',
    hint: '臨場感のあるリアルなスナップ動画',
    promptPhrase:
      '手持ちカメラの微細な揺れを活かした臨場感のあるドキュメンタリー調の実写映像',
  },
  {
    id: 'vstyle_anime',
    category: 'style',
    label: '日本のアニメ調',
    hint: '滑らかな作画と鮮やかな色彩の2Dアニメ',
    promptPhrase:
      '現代的な日本の劇場版アニメのような繊細な線画と滑らかなフレームの2Dアニメーション',
  },
  {
    id: 'vstyle_3d',
    category: 'style',
    label: '3D CG・クレイアニメ調',
    hint: '立体感のある解説・プロモーション向け',
    promptPhrase:
      '質感まで丁寧に作り込まれた高品質な3Dアニメーション映像',
  },

  // --- カメラワーク ---
  {
    id: 'cam_static',
    category: 'cameraMove',
    label: '固定ショット（三脚）',
    hint: '被写体の動きだけをじっくり見せる',
    promptPhrase: 'カメラは三脚で固定し、フレーム内の被写体の動きを安定して捉える',
  },
  {
    id: 'cam_dolly_in',
    category: 'cameraMove',
    label: 'ゆっくり寄り（ドリーイン）',
    hint: '被写体へ滑らかに近づき注目させる',
    promptPhrase: 'カメラが被写体に向かって滑らかにゆっくりと前進するドリーイン',
  },
  {
    id: 'cam_dolly_out',
    category: 'cameraMove',
    label: 'ゆっくり引き（ドリーアウト）',
    hint: '周囲の情景や広がりを明かす',
    promptPhrase: '被写体から滑らかに後ろへ引き、周囲の空間の広がりを見せるドリーアウト',
  },
  {
    id: 'cam_pan',
    category: 'cameraMove',
    label: '横パン（左右へ振る）',
    hint: '風景や空間の広がりを追う',
    promptPhrase: 'カメラを水平にゆっくりとパンさせ、風景の広がりを途切れなく映す',
  },
  {
    id: 'cam_orbit',
    category: 'cameraMove',
    label: '回り込み（オービット）',
    hint: '被写体の周囲を円を描くように回る',
    promptPhrase: '被写体を中心にカメラが滑らかに弧を描いて回り込むオービットショット',
  },
  {
    id: 'cam_follow',
    category: 'cameraMove',
    label: '追従（トラッキング）',
    hint: '歩く・走る被写体と同じ速度で追う',
    promptPhrase: '動く被写体と同じ速度で並走・追従する滑らかなトラッキングショット',
  },
  {
    id: 'cam_drone',
    category: 'cameraMove',
    label: '空撮・上昇（ドローン）',
    hint: '上から見下ろす壮大なスケール感',
    promptPhrase: 'ドローンで上空へゆっくり上昇しながら全体を見渡す滑らかな空撮ショット',
  },

  // --- 光・時間帯 ---
  {
    id: 'vlight_morning',
    category: 'lighting',
    label: '朝の自然光',
    hint: '爽やかで透明感のある斜光',
    promptPhrase: '朝の澄んだ柔らかな自然光が斜めから差し込むライティング',
  },
  {
    id: 'vlight_golden',
    category: 'lighting',
    label: '夕暮れ・ゴールデンアワー',
    hint: '温かなオレンジの光と長い影',
    promptPhrase: '夕暮れのゴールデンアワーの温かな逆光と長い影が伸びるドラマチックな光',
  },
  {
    id: 'vlight_night',
    category: 'lighting',
    label: '夜の街・ネオン反射',
    hint: '濡れた路面やガラスに映る都会の光',
    promptPhrase: '夜の街灯やネオンの光が水面や濡れた路面に反射するムーディなライティング',
  },
  {
    id: 'vlight_studio',
    category: 'lighting',
    label: 'スタジオ照明',
    hint: '商品紹介や解説向けのクリーンな光',
    promptPhrase: '被写体の質感と立体感を鮮明に引き出すクリーンなスタジオ照明',
  },

  // --- テンポ・演出 ---
  {
    id: 'tempo_realtime',
    category: 'tempo',
    label: 'リアルタイム（自然速度）',
    hint: '現実と同じ自然な時間経過',
    promptPhrase: '現実と同じ自然なスピードのリアルタイム撮影',
  },
  {
    id: 'tempo_slowmo',
    category: 'tempo',
    label: 'スローモーション',
    hint: '水しぶきや表情の変化を印象的に',
    promptPhrase: '細かな動きや粒子の挙動が美しく見える滑らかなスローモーション',
  },
  {
    id: 'tempo_timelapse',
    category: 'tempo',
    label: 'タイムラプス（早送り）',
    hint: '雲の流れや街の変化を凝縮',
    promptPhrase: '時間の経過を滑らかに凝縮したタイムラプス映像',
  },
];

export const VIDEO_SAMPLE_TEMPLATES: readonly VideoSampleTemplate[] = [
  {
    id: 'vsample_cafe',
    badge: '実写・癒やし',
    label: '湯気の立つコーヒー',
    state: {
      subject: '陶器のマグカップに注がれた淹れたてのホットコーヒー',
      location: '朝の光が差し込む木目のカフェテーブル',
      actionFlow:
        'カップから繊細な湯気がゆっくり立ち上り、窓の外の木漏れ日がテーブルの上でかすかに揺れる',
      styleId: 'vstyle_cinema',
      cameraMoveId: 'cam_dolly_in',
      lightingId: 'vlight_morning',
      tempoId: 'tempo_realtime',
      aspectRatio: '16:9',
      duration: '8s',
      loopMode: false,
      ambientAudio: '静かなカフェの環境音、遠くで小さく響く食器の音',
      bgmAudio: '落ち着いたアコースティックギターの静かなBGM',
      dialogue: '',
      noMusic: false,
      extraNotes: '被写界深度は浅く、背景を柔らかくぼかす',
    },
  },
  {
    id: 'vsample_rain_tokyo',
    badge: 'シネマ・夜景',
    label: '雨上がりの渋谷横断歩道',
    state: {
      subject: '透明な傘をたたみながら歩く20代の女性',
      location: '雨上がりの夜の都会の交差点',
      actionFlow:
        'ネオンが反射する濡れたアスファルトの上を歩き、途中で立ち止まって街の明かりを見上げる',
      styleId: 'vstyle_cinema',
      cameraMoveId: 'cam_follow',
      lightingId: 'vlight_night',
      tempoId: 'tempo_realtime',
      aspectRatio: '9:16',
      duration: '10s',
      loopMode: false,
      ambientAudio: '雨上がりの街のざわめき、濡れた路面を歩く足音、遠くの車の走行音',
      bgmAudio: '',
      dialogue: '',
      noMusic: true,
      extraNotes: '水たまりへのネオン反射を物理的に自然に描写する',
    },
  },
  {
    id: 'vsample_loop_gif',
    badge: 'ループ動画',
    label: '焚き火のシームレスループ',
    state: {
      subject: '石で囲まれたキャンプの焚き火と赤く揺れる炎',
      location: '静かな夜の森のキャンプ場',
      actionFlow:
        '炎がリズミカルに揺らめき、細かな火の粉が夜空へ舞い上がり続けて自然に最初の状態へ繋がる',
      styleId: 'vstyle_cinema',
      cameraMoveId: 'cam_static',
      lightingId: 'vlight_night',
      tempoId: 'tempo_realtime',
      aspectRatio: '1:1',
      duration: '5s',
      loopMode: true,
      ambientAudio: '薪がパチパチと爆ぜるリアルな焚き火の音、夜の虫の声',
      bgmAudio: '',
      dialogue: '',
      noMusic: true,
      extraNotes: '最初と最後のフレームが違和感なく繋がるシームレスループにする',
    },
  },
];