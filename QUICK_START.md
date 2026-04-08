# 快速开始指南

## 步骤1：获取API密钥

1. 访问 [阿里云DashScope控制台](https://dashscope.console.aliyun.com/api-key)
2. 登录阿里云账号
3. 创建API密钥，复制 `sk-` 开头的密钥

## 步骤2：配置环境变量

```bash
# Windows
copy .env .env

# 然后编辑 .env 文件，将你的API密钥填入：
# DASHSCOPE_API_KEY=sk-你的密钥
```

## 步骤3：安装依赖

```bash
pip install -r requirements.txt
```

## 步骤4：测试API连接

```bash
python test_api.py
```

如果看到AI的回复，说明配置成功！

## 步骤5：启动应用

### 方法1：直接运行
```bash
python app.py
```

### 方法2：使用uvicorn（推荐）
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### 方法3：使用启动脚本（Windows）
```bash
start.bat
```

## 步骤6：访问应用

浏览器打开：http://localhost:8000

## 可选：深度思考功能演示

```bash
python example_with_thinking.py
```

## 常见问题

### 1. API密钥错误
- 确保API密钥正确
- 确保账户有足够余额
- 检查网络连接

### 2. 依赖安装失败
- 确保Python版本 >= 3.9
- 尝试使用国内镜像源：
  ```bash
  pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
  ```

### 3. 端口被占用
- 修改端口号：`--port 8080`
- 或停止占用8000端口的程序

## 技术架构

- **前端**: HTML/CSS/JavaScript (静态文件)
- **后端**: FastAPI (Python Web框架)
- **AI模型**: 阿里云通义千问 qwen3.5-plus
- **API调用**: OpenAI SDK兼容模式

## 下一步

1. 修改前端界面（static/ 目录）
2. 添加新功能（如文件上传）
3. 部署到服务器
4. 学习项目二：文档问答系统