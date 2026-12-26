import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'

// 仅在本地 npm run dev 时挂载与线上一致的 Netlify Functions 路径。
// 密钥从本地 .env.local 读取并只注入 Node 进程环境，不会通过 import.meta.env 暴露给浏览器。
function localInterviewFunction(apiKey: string | undefined, model: string | undefined): Plugin {
  return {
    name: 'local-interview-function',
    configureServer(server) {
      server.middlewares.use('/.netlify/functions/interview', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        try {
          const chunks: Buffer[] = []
          let totalBytes = 0
          for await (const chunk of req) {
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
            totalBytes += buf.length
            if (totalBytes <= 64 * 1024) chunks.push(buf)
          }
          const bodyText = totalBytes <= 64 * 1024 ? Buffer.concat(chunks).toString('utf-8') : ' '.repeat(40_000)

          if (apiKey !== undefined) process.env.SILICONFLOW_API_KEY = apiKey
          if (model !== undefined) process.env.SILICONFLOW_MODEL = model

          const headers: Record<string, string | undefined> = {}
          for (const [key, value] of Object.entries(req.headers)) {
            headers[key.toLowerCase()] = Array.isArray(value) ? value.join(',') : value
          }
          if (!headers['x-forwarded-for']) {
            headers['x-forwarded-for'] = req.socket.remoteAddress || '127.0.0.1'
          }

          const mod = (await server.ssrLoadModule('/netlify/functions/interview.ts')) as {
            handler: (event: {
              httpMethod: string
              headers: Record<string, string | undefined>
              body: string | null
            }) => Promise<{ statusCode: number; headers: Record<string, string>; body: string }>
          }

          const result = await mod.handler({
            httpMethod: req.method || 'POST',
            headers,
            body: bodyText || null,
          })

          res.statusCode = result.statusCode
          for (const [key, value] of Object.entries(result.headers)) {
            res.setHeader(key, value)
          }
          res.end(result.body)
        } catch (error) {
          console.error('[local-interview-function] error:', error)
          res.statusCode = 500
          res.end(JSON.stringify({ error: '本地后端函数执行异常，请查看运行 npm run dev 的终端日志。' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), localInterviewFunction(env.SILICONFLOW_API_KEY, env.SILICONFLOW_MODEL)],
    server: {
      host: '127.0.0.1',
      port: 5173,
    },
  }
})
