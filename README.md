# 谬误个人主页（miuwuu.）

参考 `xiaowanbuzai.com` 的极简暗黑/暖白编辑风骨架，结合谬误本人真实项目与口语表达搭建的零依赖静态个人主页（v1.0，2026-12-25）。

## 目录结构

- `index.html`：主页面骨架、SEO 与 JSON-LD 结构化数据
- `styles.css`：深曜黑 / 暖白双主题、建筑细线网格骨架与响应式样式
- `site-data.js`：**唯一内容配置文件**（改文案、加文章、换生活照、填 X 链接全在这里改）
- `app.js`：前端路由、互动切片、站内全文阅读弹窗与表单交互
- `llms.txt`：供 AI 搜索引擎抓取的个人与项目标准名片

## 本地打开方式

- **方式一（最简单）**：直接在访达里双击 `index.html` 即可在浏览器查看完整效果。
- **方式二（本地 HTTP 服务）**：
  ```bash
  cd "/Users/miuwu/Documents/Codex工作台/01_项目/谬误个人主页"
  python3 -m http.server 8099
  ```
  浏览器访问 `http://127.0.0.1:8099/`。

## 上线状态与文件清单（v1.3 · 已上线）

- **线上公网地址**：`https://yuevaleria21-coder.github.io/`
- **GitHub 仓库**：`https://github.com/yuevaleria21-coder/yuevaleria21-coder.github.io`（`main` 分支根目录，以后改完 `git push` 约 30 秒自动更新线上）
- 已内置航海家现场生活照：`assets/portrait.jpg`（已调好黄金构图 `object-position: 50% 22%`）。
- 已内置渠道：个人微信 `zengZKJ`、公众号 `谬误u`、抖音 `谬误.AI (80975500070)`、X `https://x.com/miuwu2304`。
- 已内置服务矩阵：1. 内容获客工作台全流程搭建陪跑；2. 超级 AI 助理全板块搭建陪跑；3. AI 原生小红书内容电商陪跑（包跑通）；4. 终身服务会员（¥14,760）。
- 后续绑定独立海外域名（如 `miuwuu.com`）时，在 GitHub 仓库 Settings → Pages → Custom domain 填入域名即可。

## 隐私与脱敏自检

- 0 具体电商品类/店铺名/在售商品词泄露；
- 0 个人具体年龄/出生年月泄露。
