# Prompt Atlas

一個可部署到 GitHub Pages 的靜態提示詞角色資料庫。

## 使用方式

1. 執行 `npm run preview`。
2. 開啟 `http://127.0.0.1:4173/`。
3. 左側選擇分類與角色。
4. 右側會顯示原始英文提示詞。

## 更新資料

修改 `prompts.csv` 後執行：

```bash
npm run build:data
```

輸出資料會寫入 `data/prompts.json`。

Windows PowerShell 若因執行原則擋住 `npm`，可改用 `npm.cmd run preview` 或 `npm.cmd run build:data`。
