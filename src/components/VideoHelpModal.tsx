import { useEffect, useRef } from 'react';

interface VideoHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VideoHelpModal({ isOpen, onClose }: VideoHelpModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-help-modal-title"
      onClick={onClose}
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="video-help-modal-title">使い方・Gemini Omni 動画生成のコツ</h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close-button"
            onClick={onClose}
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <section className="help-section">
            <h3>基本の3ステップ</h3>
            <ol>
              <li>
                左のフォームで被写体・動き・カメラワーク・音声を選ぶ（まずは「サンプル入力」も便利です）。
              </li>
              <li>
                右側の「プロンプトをコピー」で自動生成されたプロンプトをコピーする。
              </li>
              <li>
                「Geminiを開いて貼り付ける」を押し、そのまま送信して動画を生成する。
              </li>
            </ol>
          </section>

          <section className="help-section">
            <h3>Nano Banana（画像ツール）との連携</h3>
            <ul>
              <li>
                <strong>画像から動画（開始フレーム）：</strong>Nano Banana で作った画像を1枚添付し、「画像から動画」タブで動きを指定すると、狙い通りのキャラクターや構図を維持したまま動画化できます。
              </li>
              <li>
                <strong>最初＋最後フレーム補間：</strong>2枚の画像を添付し、1枚目から2枚目への変化を指定すると滑らかに繋がります（長さは10秒以下推奨）。
              </li>
            </ul>
          </section>

          <section className="help-section">
            <h3>自然な動画・音声を出すコツ</h3>
            <ul>
              <li>
                <strong>時間経過と物理的な動きを書く：</strong>「湯気が立ち上る」「風に吹かれて髪が揺れる」など、時間とともに変化する要素を書くと静止画的になりにくくなります。
              </li>
              <li>
                <strong>音声の除外指定を活用する：</strong>不要なBGMや話し声を防ぎたい場合は、「BGM・音楽を入れない」にチェックを入れるか「セリフなし」と明記すると安定します。
              </li>
              <li>
                <strong>修正・延長は1回1〜2点に絞る：</strong>生成後の「延長・修正」タブでは、カメラアングルだけ変える・天候だけ変えるなど、変更点を絞ると元の動画の一貫性が保たれます。
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}