# tamacat-svelte-ui

tamacat の Web アプリで共通に使う、Svelte 5 の小さな UI 部品集。

- ブラウザー標準の要素（`<dialog>`、`<select>`、Popover API など）を基にした部品で、Svelte 以外の依存はない
- 文字サイズと余白は 3 段階、ライト / ダークに対応。フォントはシステムのものだけを使う
- 厳しい CSP（`style-src 'self'`）でも動く
- キーボード操作とスクリーンリーダーに配慮（名前のある部品、色だけに頼らない状態表示）
- 文言は英語が既定で、アプリから差し替える

ソースをそのまま配布するので、使う部品だけがアプリに入る。

## 使い方

[Releases](https://github.com/tamacat/tamacat-svelte-ui/releases) のパッケージの URL を指定してインストールする。

```bash
npm install https://github.com/tamacat/tamacat-svelte-ui/releases/download/v0.1.0/tamacat-svelte-ui-0.1.0.tgz
```

更新するときは、URL のバージョン（2 か所）を変えてもう一度実行する。内容は `package-lock.json` のハッシュで固定される。

アプリの入口で、スタイルを読み込み、必要なら文言と保存先を設定する。

```ts
import '@tamacat/svelte-ui/tokens.css';
import { setLabels } from '@tamacat/svelte-ui/labels';
import { setStorePrefix } from '@tamacat/svelte-ui/table';

setLabels({ cancel: 'キャンセル', save: '保存' }); // 省いた文言は英語
setStorePrefix('myapp.'); // 一覧の設定を保存する localStorage のキーの先頭
```

```svelte
<script lang="ts">
  import DataTable from '@tamacat/svelte-ui/DataTable.svelte';
  import type { Column } from '@tamacat/svelte-ui/table';

  const columns: Column<User>[] = [
    { id: 'name', header: '名前', text: (u) => u.name, rowHeader: true },
    { id: 'role', header: 'ロール', text: (u) => u.role, enumerated: true },
  ];
</script>

<DataTable tableId="users" rows={users} {columns} key={(u) => u.id} empty="ユーザーはいません。" />
```

Svelte 5.29 以降が必要。Vite（`@sveltejs/vite-plugin-svelte`）ではそのまま使える。esbuild だけでビルドするアプリには、Svelte のコンパイラーを呼ぶだけのプラグインを用意している。

```js
import { sveltePlugin } from '@tamacat/svelte-ui/esbuild-plugin';

await esbuild.build({ conditions: ['svelte', 'browser', 'production'], plugins: [sveltePlugin()], /* ... */ });
```

## 部品

| 部品 | 内容 |
|---|---|
| `DataTable` | 一覧。キーワードと列ごとのフィルター（保存可）、並べ替え、列幅、ページ分割、表示設定、行の選択。渡された行をブラウザーで絞り込む |
| `SimpleTable` | フィルターやページ分割のない短い表。列の定義は `DataTable` と同じ |
| `LineChart` | 時系列の折れ線グラフ。値の読み取り（マウス・矢印キー）とドラッグでの期間選択 |
| `DateRange` | 期間の選択（「直近 3 時間」などの相対指定と、開始・終了の指定） |
| `RemoteSelect` / `RemoteMultiSelect` | 多くの候補からの選択。入力に応じてサーバーで検索し、全件は読み込まない |
| `MultiSelect` | 少ない候補からの複数選択 |
| `Field` | 名前・説明・エラーの付いた入力欄 |
| `Modal` | ダイアログ |
| `Menu` / `Popover` | 操作のメニュー / ボタンから開くパネル |
| `Tabs`、`Section`、`Pagination` | タブ、見出し付きの区画、ページ送り |
| `Alert`、`Status`、`Badge`、`Spinner`、`Icon` | メッセージ、状態、ラベル、読み込み中、アイコン |

引数は各部品の `$props()` の型とコメントに書いてある。実際の表示と使い方の例はデモ（`demo/Demo.svelte`）にある。

## デザイン

色・文字・余白は `src/tokens.css` の CSS 変数にまとめてあり、アプリ側で上書きできる。`<html>` の属性で切り替える。

| 属性 | 値 |
|---|---|
| `data-theme` | `light`（既定）/ `dark` |
| `data-density` | `compact`（13px。既定）/ `dense`（12px）/ `standard`（14px） |

`tokens.css` は `button`、`input`、`h1` などの基本の見た目も決める。

## 開発

Node.js 24 が必要。

```bash
npm ci
npm run check       # 型チェック
npm test            # 画面に依存しない処理のテスト
npm run demo:serve  # デモ http://localhost:5180
```

- 部品はアプリの知識（API、文言のキー、画面の URL）を持たない
- テンプレートに `style="..."` を書かない（CSP で無効になる）。値が変わるものは `style:width={...}` を使う
- 依存パッケージは増やさない

リリースは、`package.json` のバージョンを上げて `main` に入れ、同じ番号のタグ（`v0.1.0`）をプッシュする。GitHub Actions がパッケージを作り、Release に置く。

## ライセンス

[Apache License 2.0](LICENSE)
