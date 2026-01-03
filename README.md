# 🎯 会议文件转换管理系统 - 前端

一个现代化的会议记录管理系统前端，基于React + TypeScript构建，提供直观的用户界面和流畅的用户体验。

![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9.3-blue)
![Vite](https://img.shields.io/badge/Vite-4.1.0-purple)
![Ant Design](https://img.shields.io/badge/Ant%20Design-5.2.3-blue)
![Node](https://img.shields.io/badge/Node-18+-green)

## ✨ 功能特性

### 📋 核心功能
- **📊 仪表板**: 会议文件总览，快速访问最近处理的会议
- **📁 文件管理**: 上传、查看和管理会议文件
- **👥 参会人员**: 管理和查看会议参与人员信息
- **🔍 文件详情**: 详细的文件信息和内容展示
- **📤 文件上传**: 支持多种文件格式的会议文件上传

### 🎨 用户体验
- **响应式设计**: 适配桌面端和移动端
- **现代化UI**: 基于Ant Design的专业界面设计
- **实时反馈**: 操作状态实时显示和错误处理
- **路由导航**: 基于React Router的单页应用导航

### 🔧 技术特性
- **TypeScript**: 完整的类型安全和开发体验
- **组件化架构**: 高度可复用的组件设计
- **API集成**: 基于Axios的RESTful API调用
- **状态管理**: 现代化的状态管理模式

## 🚀 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖
```bash
# 克隆项目
git clone <repository-url>
cd meeting-frontend

# 安装依赖
npm install
```

### 开发环境
```bash
# 启动开发服务器
npm run dev

# 应用将在 http://localhost:5173 启动
```

### 构建生产版本
```bash
# 构建应用
npm run build

# 预览构建结果
npm run preview
```

### 代码检查
```bash
# 运行ESLint检查
npm run lint
```

## 🏗️ 项目结构

```
src/
├── components/          # 可复用组件
│   ├── Header.tsx      # 页面头部组件
│   └── Sidebar.tsx     # 侧边栏组件
├── pages/              # 页面组件
│   ├── Dashboard.tsx   # 仪表板页面
│   ├── FileList.tsx    # 文件列表页面
│   ├── FileDetail.tsx  # 文件详情页面
│   ├── FileUpload.tsx  # 文件上传页面
│   └── Participants.tsx # 参会人员页面
├── services/           # API服务
│   └── api.ts          # API调用封装
├── styles/             # 样式文件
│   └── global.css      # 全局样式
├── App.tsx             # 主应用组件
└── main.tsx            # 应用入口
```

## 🛠️ 技术栈

### 核心框架
- **React 18.2.0**: 现代化的前端框架
- **TypeScript 4.9.3**: 类型安全的JavaScript
- **Vite 4.1.0**: 快速的构建工具

### UI框架
- **Ant Design 5.2.3**: 企业级UI设计语言
- **@ant-design/icons 5.0.1**: 图标库

### 路由和状态
- **react-router-dom 6.8.1**: 客户端路由
- **react-query 3.39.3**: 服务器状态管理

### 其他依赖
- **axios 1.3.4**: HTTP客户端
- **styled-components 5.3.6**: CSS-in-JS样式
- **dayjs 1.11.7**: 日期处理
- **react-syntax-highlighter 15.5.0**: 代码高亮

## 📡 API集成

项目通过`/services/api.ts`中的Axios实例与后端API通信：

```typescript
// API基础配置
const api = axios.create({
  baseURL: '/api',  // 通过Nginx代理
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})
```

### 主要API端点
- `GET /api/dashboard/*` - 仪表板相关数据
- `GET /api/files/*` - 文件管理相关操作
- `POST /api/files/upload` - 文件上传

## 🐳 Docker部署

### 构建Docker镜像
```bash
# 构建前端镜像
docker build -t meeting-frontend .
```

### Docker Compose
```yaml
frontend:
  build: ./frontend
  environment:
    - BACKEND_HOST=backend:8080
  ports:
    - "80:80"
  depends_on:
    - backend
```

### Nginx配置
项目包含优化的Nginx配置，支持：
- 静态文件服务
- API反向代理
- Gzip压缩
- 安全头部设置
- 跨域处理

## 🔒 安全特性

- **内容安全策略**: 防止XSS攻击
- **跨域处理**: 安全的跨域资源共享配置
- **输入验证**: 客户端输入验证和清理
- **HTTPS支持**: 生产环境HTTPS配置

## 🎯 部署到Zeabur

1. **连接GitHub仓库**: 将代码推送到GitHub
2. **创建新项目**: 在Zeabur中创建前端项目
3. **配置环境变量**:
   ```
   BACKEND_HOST=your-backend-domain
   ```
4. **部署设置**:
   - 构建命令: `npm run build`
   - 输出目录: `dist`
   - 启动命令: 使用内置的nginx配置

## 🧪 测试

### 开发测试
```bash
# 启动开发服务器进行手动测试
npm run dev
```

### 构建测试
```bash
# 构建并预览生产版本
npm run build && npm run preview
```

## 📈 性能优化

- **代码分割**: 基于路由的懒加载
- **资源压缩**: Vite自动优化
- **缓存策略**: Nginx静态资源缓存
- **Bundle分析**: 支持构建产物分析

## 🐛 故障排除

### 常见问题

**Q: 页面刷新后出现404错误**
A: 检查nginx配置是否正确处理React Router的客户端路由

**Q: API请求失败**
A: 确认后端服务正常运行，检查API基础URL配置

**Q: 构建失败**
A: 检查Node.js版本（需要18+），清理node_modules重新安装

### 调试技巧
```bash
# 查看详细错误信息
npm run dev -- --debug

# 清理构建缓存
rm -rf node_modules/.vite
```

## 🤝 贡献指南

1. Fork本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👨‍💻 开发者

- **开发**: [hhb-github](https://github.com/hhb-github)

## 📞 联系方式

如有问题或建议，请通过GitHub Issues联系

---

⭐ 如果这个项目对您有帮助，请给它一个星标！