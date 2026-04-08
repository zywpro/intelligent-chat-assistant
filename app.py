"""
智能聊天助手 - 大模型应用第一个项目
功能：基础对话、历史记录、多轮对话
技术栈：FastAPI + 阿里云通义千问API + HTML前端
"""

import os
from typing import List, Dict
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 初始化FastAPI应用
app = FastAPI(title="智能聊天助手", description="大模型应用第一个项目")

# 配置静态文件和模板
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# 配置阿里云通义千问API（OpenAI兼容模式）
api_key = os.getenv("DASHSCOPE_API_KEY")
if not api_key:
    print("警告：未设置DASHSCOPE_API_KEY环境变量")
    print("请获取阿里云API密钥：https://dashscope.console.aliyun.com/api-key")
    print("当前使用测试模式")
    client = None
else:
    client = OpenAI(
        api_key=api_key,
        base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
    )

# 数据模型
class Message(BaseModel):
    role: str  # user, assistant, system
    content: str

class ChatRequest(BaseModel):
    message: str
    conversation_id: str = "default"
    temperature: float = 0.7
    max_tokens: int = 1000

class ChatResponse(BaseModel):
    response: str
    conversation_id: str
    tokens_used: int = 0

# 存储对话历史（生产环境应使用数据库）
conversation_history: Dict[str, List[Dict]] = {}

def get_conversation_history(conversation_id: str) -> List[Dict]:
    """获取对话历史"""
    if conversation_id not in conversation_history:
        # 初始化对话，可以添加系统提示
        conversation_history[conversation_id] = [
            {
                "role": "system",
                "content": "你是一个友好的AI助手，乐于帮助用户解决问题。回答要简洁、准确、有帮助。"
            }
        ]
    return conversation_history[conversation_id]

def add_to_history(conversation_id: str, role: str, content: str):
    """添加消息到历史"""
    history = get_conversation_history(conversation_id)
    history.append({"role": role, "content": content})
    # 限制历史长度，避免token过多
    if len(history) > 20:
        # 保留系统提示和最近的对话
        history = [history[0]] + history[-19:]
        conversation_history[conversation_id] = history

def clear_history(conversation_id: str):
    """清空对话历史"""
    if conversation_id in conversation_history:
        # 只保留系统提示
        conversation_history[conversation_id] = conversation_history[conversation_id][:1]

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """首页"""
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy", "service": "智能聊天助手"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """聊天接口"""
    try:
        # 获取对话历史
        history = get_conversation_history(request.conversation_id)
        
        # 添加用户消息到历史
        add_to_history(request.conversation_id, "user", request.message)
        
        # 调用阿里云通义千问API（OpenAI兼容模式）
        if not client:
            # 测试模式，返回模拟响应
            response_text = f"测试响应：你说了 '{request.message}'。这是一个测试响应，请设置真实的DASHSCOPE_API_KEY环境变量。"
            tokens_used = 0
        else:
            try:
                # 调用通义千问3.5-plus模型
                completion = client.chat.completions.create(
                    model="qwen3.5-plus",
                    messages=history,
                    temperature=request.temperature,
                    max_tokens=request.max_tokens,
                    extra_body={"enable_thinking": False}  # 关闭思考过程，避免复杂处理
                )
                
                response_text = completion.choices[0].message.content
                tokens_used = completion.usage.total_tokens if hasattr(completion, 'usage') else 0
                    
            except Exception as e:
                # 如果API调用失败，使用备用响应
                response_text = f"抱歉，API调用失败：{str(e)}。请检查API密钥和网络连接。"
                tokens_used = 0
                print(f"异常错误：{str(e)}")
        
        # 添加助手响应到历史
        add_to_history(request.conversation_id, "assistant", response_text)
        
        return ChatResponse(
            response=response_text,
            conversation_id=request.conversation_id,
            tokens_used=tokens_used
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"聊天处理失败: {str(e)}")

@app.post("/api/clear/{conversation_id}")
async def clear_conversation(conversation_id: str):
    """清空对话历史"""
    clear_history(conversation_id)
    return {"status": "success", "message": "对话历史已清空"}

@app.get("/api/history/{conversation_id}")
async def get_history(conversation_id: str):
    """获取对话历史"""
    history = get_conversation_history(conversation_id)
    # 过滤掉系统提示
    user_history = [msg for msg in history if msg["role"] != "system"]
    return {"conversation_id": conversation_id, "history": user_history}

if __name__ == "__main__":
    import uvicorn
    print("启动智能聊天助手...")
    print("访问 http://localhost:8000 使用聊天界面")
    print("API文档：http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)