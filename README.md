# 王君升 · AI 产品经理个人作品集

基于 React 19 + Vite + TypeScript + React Router 构建的中文求职作品集网站。手机端优先，兼容桌面端；AI 数字分身通过 Netlify Functions 后端调用硅基流动（SiliconFlow）模型。

## 四个模块

1. **个人主页**（`/`）：个人介绍、求职方向、核心能力、三项代表性成果、项目一览与电话/邮箱联系方式。
2. **项目作品集**（`/projects`）：商户数字化经营管理小程序（OCR 明确标注探索中未上线）、AI 辅助销售辅导、智能家居远程控制系统。
3. **AI 数字分身**（`/interview`）：
   - 由 Netlify Function 后端调用硅基流动 `deepseek-ai/DeepSeek-R1-0528-Qwen3-8B`（可用环境变量 `SILICONFLOW_MODEL` 覆盖为平台模型广场显示的准确 ID）。
   - 系统提示词直接读取 `src/data/portfolio.ts` 中的简历与项目资料，限制模型不得虚构经历与数据。
   - 支持自由提问、多轮上下文、6 个推荐问题快捷调用真实模型、清空对话（同时中止进行中的请求）、加载状态、超时与异常重试。
   - 双重调用限制：浏览器本地每日 30 次计数 + 服务端按 IP 限流（每分钟 6 次、每日 30 次，实例内存级防刷）。
   - API Key 只通过服务端环境变量 `SILICONFLOW_API_KEY` 读取，前端代码与构建产物均不包含密钥。
4. **企业 AI 赋能方案**（`/solution`）：PCB 制造企业四环节方案思路（明确标注为方案示例，非已实施客户案例）。

## 本地配置与运行

1. 复制 `.env.example` 为 `.env.local`（项目根目录已预建空的 `.env.local`）。
2. 在 `.env.local` 中填写你的密钥：`SILICONFLOW_API_KEY=sk-你的密钥`，保存后重启开发服务。该文件已被 `.gitignore` 忽略。
3. 运行命令：

```bash
npm run dev      # 本地开发，已内置 / .netlify/functions/interview 本地函数路由，默认 http://127.0.0.1:5173/
npm run lint     # 静态检查
npm run build    # 类型检查 + 生产构建（输出 dist/）
npm run preview  # 仅预览静态产物（注意：纯静态 preview 不运行后端函数，测试完整功能请用 npm run dev 或 Netlify）
```

## Netlify 部署要点

- 项目根目录包含 `netlify.toml`（构建命令 `npm run build`、发布目录 `dist`、函数目录 `netlify/functions`）与 `public/_redirects`（SPA 回退，保证项目详情页直达不 404）。
- 在 Netlify 中配置环境变量 `SILICONFLOW_API_KEY`（Scopes 勾选 Functions / Runtime），不要把密钥写进任何前端代码或提交到仓库。
- 若平台模型 ID 有调整，可额外添加可选环境变量 `SILICONFLOW_MODEL`，保存后触发一次重新部署（Redeploy）。
