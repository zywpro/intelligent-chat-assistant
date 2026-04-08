#!/usr/bin/env python3
"""
使用深度思考功能的示例
展示如何调用阿里云通义千问的思考功能
"""

import os
from dotenv import load_dotenv
from openai import OpenAI

# 加载环境变量
load_dotenv()

# 获取API密钥
api_key = os.getenv("DASHSCOPE_API_KEY")
if not api_key:
    print("错误：未设置DASHSCOPE_API_KEY环境变量")
    exit(1)

# 创建客户端
client = OpenAI(
    api_key=api_key,
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
)

def chat_with_thinking():
    """带有深度思考的聊天示例"""
    print("=" * 60)
    print("深度思考功能示例")
    print("=" * 60)
    
    # 用户输入
    user_message = "请解释一下量子计算的基本原理"
    
    print(f"\n用户：{user_message}")
    print("\n" + "=" * 60)
    print("AI思考过程：")
    print("=" * 60)
    
    messages = [
        {"role": "user", "content": user_message}
    ]
    
    # 调用API，启用深度思考
    completion = client.chat.completions.create(
        model="qwen3.5-plus",
        messages=messages,
        extra_body={"enable_thinking": True},
        stream=True  # 使用流式输出
    )
    
    is_answering = False  # 是否进入回复阶段
    final_answer = ""
    
    for chunk in completion:
        delta = chunk.choices[0].delta
        
        # 输出思考过程
        if hasattr(delta, "reasoning_content") and delta.reasoning_content is not None:
            if not is_answering:
                print(delta.reasoning_content, end="", flush=True)
        
        # 输出最终回答
        if hasattr(delta, "content") and delta.content:
            if not is_answering:
                print("\n" + "=" * 60)
                print("完整回复：")
                print("=" * 60)
                is_answering = True
            print(delta.content, end="", flush=True)
            final_answer += delta.content
    
    return final_answer

def chat_without_thinking():
    """没有深度思考的普通聊天示例"""
    print("\n" + "=" * 60)
    print("普通模式（无深度思考）：")
    print("=" * 60)
    
    user_message = "请解释一下量子计算的基本原理"
    print(f"\n用户：{user_message}")
    
    messages = [
        {"role": "user", "content": user_message}
    ]
    
    completion = client.chat.completions.create(
        model="qwen3.5-plus",
        messages=messages,
        extra_body={"enable_thinking": False}  # 关闭思考过程
    )
    
    print("\nAI回复：")
    print(completion.choices[0].message.content)

def main():
    """主函数"""
    print("阿里云通义千问深度思考功能演示")
    print("=" * 60)
    
    try:
        print("\n1. 使用深度思考功能（显示思考过程）：")
        chat_with_thinking()
        
        print("\n" + "=" * 60)
        print("\n2. 使用普通功能（不显示思考过程）：")
        chat_without_thinking()
        
        print("\n" + "=" * 60)
        print("演示完成！")
        
    except Exception as e:
        print(f"\n发生错误：{str(e)}")

if __name__ == "__main__":
    main()