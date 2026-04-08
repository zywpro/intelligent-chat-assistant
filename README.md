# 智能聊天助手

大模型应用学习路线的第一个项目 - 从零开始构建智能聊天应用

## 📋 项目简介

这是一个入门级的大模型应用项目，帮助你掌握：
- 大模型API调用基础
- Web应用开发（FastAPI + 前端）
- 对话状态管理
- 项目部署基础

## 🎯 学习目标

通过完成本项目，你将能够：
1. ✅ 理解大模型API的基本调用方式
2. ✅ 构建完整的Web应用前后端
3. ✅ 实现多轮对话状态管理
4. ✅ 部署一个可公开访问的AI应用

## 🛠️ 技术栈

### 后端
- **FastAPI**: 现代、快速的Web框架
- **阿里云通义千问API**: 大模型能力调用（qwen3.5-plus模型）
- **Python 3.9+**: 主要编程语言

### 前端
- **HTML/CSS/JavaScript**: 基础Web技术
- **Responsive Design**: 响应式布局
- **Modern UI**: 现代化用户界面

## 🚀 快速开始

### 1. 环境准备

```bash
# 克隆项目
cd 第一个项目_智能聊天助手

# 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

### 2. 配置API密钥

```bash
# 复制环境变量示例文件
cp .env .env

# 编辑.env文件，填入你的阿里云API密钥
# 获取地址：https://dashscope.console.aliyun.com/api-key
```

### 3. 启动应用

```bash
# 开发模式启动
python app.py

# 或者使用uvicorn直接启动
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### 4. 访问应用

- 主界面：http://localhost:8000
- API文档：http://localhost:8000/docs
- 健康检查：http://localhost:8000/api/health

## 📁 项目结构

```
第一个项目_智能聊天助手/
├── app.py              # 主应用程序
├── requirements.txt    # Python依赖
├── .env.example       # 环境变量示例
├── README.md          # 项目说明
├── templates/         # HTML模板
│   └── index.html    # 主页面
└── static/           # 静态文件
    ├── style.css     # 样式表
    └── script.js     # 前端脚本
```

## 🎮 功能特性

### 基础功能
- ✅ 实时对话交互
- ✅ 对话历史记录
- ✅ 多轮对话管理
- ✅ 响应时间统计

### 用户体验
- ✅ 响应式设计（支持手机/平板/桌面）
- ✅ 现代化UI界面
- ✅ 实时状态显示
- ✅ 错误友好提示

### 开发者友好
- ✅ 完整的API文档
- ✅ 清晰的代码结构
- ✅ 详细的注释说明
- ✅ 测试模式支持

## 🔧 API接口

### 主要接口

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/` | 聊天主界面 |
| GET | `/api/health` | 健康检查 |
| POST | `/api/chat` | 发送消息 |
| GET | `/api/history/{conversation_id}` | 获取历史 |
| POST | `/api/clear/{conversation_id}` | 清空历史 |

### 聊天请求示例

```json
{
  "message": "你好，介绍一下你自己",
  "conversation_id": "default",
  "temperature": 0.7,
  "max_tokens": 1000
}
```

### 聊天响应示例

```json
{
  "response": "你好！我是一个AI助手，专门帮助用户解答问题和提供信息...",
  "conversation_id": "default",
  "tokens_used": 45
}
```

## 📚 学习路径

### 第一周：基础掌握
1. 运行现有项目，理解整体架构
2. 学习FastAPI基本用法
3. 掌握OpenAI API调用

### 第二周：功能扩展
1. 添加用户身份验证
2. 实现文件上传功能
3. 添加对话导出功能

### 第三周：性能优化
1. 添加对话缓存
2. 实现异步处理
3. 优化前端性能

## 🧪 测试模式

如果未设置API密钥，应用将进入测试模式：
- 返回模拟响应
- 无需真实API调用
- 适合学习和演示

## 🔄 后续项目

完成本项目后，可以继续：
1. **项目二**: 文档问答系统（RAG技术）
2. **项目三**: 智能任务助手（Agent开发）
3. **项目四**: 企业知识库系统（完整应用）

## 🤝 贡献指南

欢迎提交Issue和Pull Request！
1. Fork本仓库
2. 创建功能分支
3. 提交更改
4. 发起Pull Request

## 📄 许可证

MIT License - 详见LICENSE文件

## 🌟 学习建议

1. **先跑起来**: 不要纠结细节，先让项目运行起来
2. **修改代码**: 尝试修改功能，看看会发生什么
3. **添加功能**: 在现有基础上添加自己想要的功能
4. **理解原理**: 每行代码都要知道为什么这样写

## 📞 联系我们

如有问题或建议：
- 提交GitHub Issue
- 查看项目文档
- 参与社区讨论

---

**开始你的大模型应用开发之旅吧！** 🚀