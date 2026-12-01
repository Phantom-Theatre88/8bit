# Moving Head independent 3D laboratory — ASTER P400

独立した検証版。本番教材への接続なし。採用・完成LOCK前。

## 起動

このフォルダで `python3 -m http.server 8765 --bind 127.0.0.1` を実行し、http://localhost:8765 を開く。Macでは `start.command` も使用可能。Python 3が必要。Three.js 0.180.0をvendorに同梱済みで、実行時の外部CDN・npm取得は不要。ファイルを直接開くfile://方式はGLBの読み込み制限があるため非対応。

- ドラッグで任意視点、右ドラッグで移動、ホイール／ピンチで拡大。
- PAN／TILTを切り替えて同じCoarse／Fineを使用。両軸の値を保持。
- 8bitはCoarseだけ、16bitはCoarse×256＋Fine。両軸の指令・実表示角度を常時表示。
- 「全域・同時動作」はDMX入力とは別の検査軌道。停止／中央へ／数値入力で解除。
- モーター追従はPAN 90°/s、TILT 70°/sの仮定値。OFFで指令角度へ直接設定。

## 編集・再生成

`model/aster-p400.blend` は編集可能なモデルとスタジオ。`model/build_fixture.py` が寸法・形状・材質・親子関係の生成元。

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python model/build_fixture.py
npm ci  # Node検証用。ブラウザ起動には不要
node --test tests/*.test.mjs
```

Blender 5.0.1、Node 22.17.0で確認。GLBはメートル／Y-up、Blenderはメートル／Z-up。BASE → YOKE → HEADのEmpty階層を保持。モデルの原点やピボットを変更したら、クリアランスとGLB検査を必ず再実行する。

## 内容

- model/: GLB・Blender・生成Python
- renders/: 同一モデルの実レンダリング4枚
- viewer.mjs / control.mjs / index.html: 独立Three.jsビューア
- tests/: 数値・階層・全域同時姿勢試験
- clearance.json / test-results.txt / REPORT.md: 検証根拠・限界・再開地点
- vendor/: Three.js 0.180.0と必要な標準アドオン（MIT、THREE-LICENSE参照）

オリジナル形状・自作材質。ASTER P400は試作識別名で、実在製品の仕様・400W実測性能を表すものではない。
