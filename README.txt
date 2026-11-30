
【2026-11-30 正本参照】
設計原則・聖典・LOCK・判断・進捗の正本はNotion。作業開始時に最新の共通聖典とLOCKを確認する。
共通聖典: https://www.notion.so/41f765a919dc8111966ce132cef31bdf
LOCK・判断記録: https://www.notion.so/426765a919dc812d935add28a1d96294
以下のGitHub内聖典への旧参照は履歴参照として扱う。GitHubはコード・CSS・素材・実装・検証の正本。

Top MovingHead integrated V1.0

変更点:
- MovingHead教材をV1.0化。
- 精度比較ON時はPAN 540°の可動域ゲージを追加。
- 0°→360°→540°の「一周＋半周」を表示。
- 8bit / 16bit の差は、ゴースト表示と540°ゲージ上のTARGET / 8bit / 16bitマークで確認。
- PowerOn / Calibration Error / Start-Endインジケーターは継続。

V1.1: PAN 540°を画面上のヘッド回転と二重リングで表現。文字説明に頼らず、一周＋半周が見えるように修正。

教材共通の聖典（設計・改修時に必ず確認）:
- docs/8bit_LEARNING_LOCK.md
- 電気の知識がない人を出発点とし、用語を説明してから問いかける。
