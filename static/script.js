// 智能聊天助手 - 前端JavaScript代码

class ChatApp {
    constructor() {
        this.conversationId = 'default';
        this.messageCount = 0;
        this.totalTokens = 0;
        this.isConnected = false;
        this.isProcessing = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.checkApiStatus();
        this.loadHistory();
    }
    
    bindEvents() {
        // 发送按钮点击事件
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        
        // 输入框回车事件
        const input = document.getElementById('message-input');
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // 输入框自动调整高度
        input.addEventListener('input', () => {
            this.adjustTextareaHeight(input);
        });
        
        // 清空对话按钮
        document.getElementById('clear-btn').addEventListener('click', () => this.clearConversation());
        
        // 温度滑块
        const tempSlider = document.getElementById('temperature');
        const tempValue = document.getElementById('temp-value');
        tempSlider.addEventListener('input', () => {
            tempValue.textContent = tempSlider.value;
        });
        
        // 页面加载完成后设置初始高度
        window.addEventListener('load', () => {
            this.adjustTextareaHeight(input);
        });
    }
    
    adjustTextareaHeight(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
    }
    
    async checkApiStatus() {
        const statusElement = document.getElementById('api-status');
        statusElement.classList.remove('connected', 'disconnected');
        statusElement.textContent = '检查中...';
        
        try {
            const response = await fetch('/api/health');
            if (response.ok) {
                this.isConnected = true;
                statusElement.textContent = 'API已连接';
                statusElement.classList.add('connected');
            } else {
                throw new Error('API响应异常');
            }
        } catch (error) {
            this.isConnected = false;
            statusElement.textContent = 'API未连接';
            statusElement.classList.add('disconnected');
            console.warn('API检查失败:', error);
        }
    }
    
    async sendMessage() {
        if (this.isProcessing) return;
        
        const input = document.getElementById('message-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        // 禁用发送按钮和输入框
        this.setProcessingState(true);
        
        // 添加用户消息到界面
        this.addMessageToUI('user', message);
        input.value = '';
        this.adjustTextareaHeight(input);
        
        // 发送到API
        const temperature = parseFloat(document.getElementById('temperature').value);
        const maxTokens = parseInt(document.getElementById('max-tokens').value);
        
        const startTime = Date.now();
        
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    conversation_id: this.conversationId,
                    temperature: temperature,
                    max_tokens: maxTokens
                })
            });
            
            const data = await response.json();
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            if (response.ok) {
                // 添加AI响应到界面
                this.addMessageToUI('assistant', data.response);
                
                // 更新统计信息
                this.messageCount++;
                this.totalTokens += data.tokens_used;
                this.updateStats(responseTime);
                
                // 滚动到底部
                this.scrollToBottom();
            } else {
                throw new Error(data.detail || '请求失败');
            }
            
        } catch (error) {
            console.error('发送消息失败:', error);
            this.addMessageToUI('assistant', `抱歉，出现错误：${error.message}。请检查API连接。`);
        } finally {
            // 恢复发送按钮和输入框
            this.setProcessingState(false);
        }
    }
    
    setProcessingState(isProcessing) {
        this.isProcessing = isProcessing;
        const sendBtn = document.getElementById('send-btn');
        const input = document.getElementById('message-input');
        
        if (isProcessing) {
            sendBtn.disabled = true;
            sendBtn.innerHTML = '<span class="loading"><span class="loading-dots"><span></span><span></span><span></span></span> 处理中</span>';
            input.disabled = true;
        } else {
            sendBtn.disabled = false;
            sendBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 发送';
            input.disabled = false;
            input.focus();
        }
    }
    
    addMessageToUI(role, content) {
        const chatHistory = document.getElementById('chat-history');
        
        // 创建消息元素
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        // 根据角色设置头像和显示名称
        let avatarIcon, senderName;
        switch(role) {
            case 'user':
                avatarIcon = 'fas fa-user';
                senderName = '你';
                break;
            case 'assistant':
                avatarIcon = 'fas fa-robot';
                senderName = 'AI助手';
                break;
            default:
                avatarIcon = 'fas fa-info-circle';
                senderName = '系统';
        }
        
        const now = new Date();
        const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        messageDiv.innerHTML = `
            <div class="avatar">
                <i class="${avatarIcon}"></i>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="sender">${senderName}</span>
                    <span class="time">${timeString}</span>
                </div>
                <div class="message-text">${this.escapeHtml(content)}</div>
            </div>
        `;
        
        chatHistory.appendChild(messageDiv);
        
        // 自动滚动到底部
        this.scrollToBottom();
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    scrollToBottom() {
        const chatHistory = document.getElementById('chat-history');
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }
    
    async clearConversation() {
        if (!confirm('确定要清空当前对话历史吗？')) return;
        
        try {
            const response = await fetch(`/api/clear/${this.conversationId}`, {
                method: 'POST'
            });
            
            if (response.ok) {
                // 清空界面上的对话历史
                const chatHistory = document.getElementById('chat-history');
                chatHistory.innerHTML = `
                    <div class="message system">
                        <div class="avatar">
                            <i class="fas fa-info-circle"></i>
                        </div>
                        <div class="message-content">
                            <div class="message-header">
                                <span class="sender">系统</span>
                                <span class="time">刚刚</span>
                            </div>
                            <div class="message-text">
                                对话历史已清空。输入消息开始新的对话吧！
                            </div>
                        </div>
                    </div>
                `;
                
                // 重置统计
                this.messageCount = 0;
                this.totalTokens = 0;
                this.updateStats(0);
                
                // 显示成功提示
                this.showToast('对话历史已清空', 'success');
            }
        } catch (error) {
            console.error('清空对话失败:', error);
            this.showToast('清空失败，请重试', 'error');
        }
    }
    
    async loadHistory() {
        try {
            const response = await fetch(`/api/history/${this.conversationId}`);
            if (response.ok) {
                const data = await response.json();
                // 这里可以加载历史消息，但为了简单起见，我们只显示当前会话
                // 实际项目中可以在这里加载历史消息
            }
        } catch (error) {
            console.warn('加载历史失败:', error);
        }
    }
    
    updateStats(responseTime) {
        document.getElementById('message-count').textContent = this.messageCount;
        document.getElementById('token-count').textContent = this.totalTokens;
        document.getElementById('response-time').textContent = `${responseTime}ms`;
    }
    
    showToast(message, type = 'info') {
        // 创建toast元素
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        // 添加到页面
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => toast.classList.add('show'), 10);
        
        // 3秒后移除
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// 工具函数
function showApiDocs() {
    window.open('/docs', '_blank');
}

function showSourceCode() {
    alert('项目源码位于：第一个项目_智能聊天助手/\n\n包含文件：\n- app.py (后端)\n- templates/index.html (前端)\n- static/style.css (样式)\n- static/script.js (交互)');
}

function showLearningPath() {
    alert('这是大模型应用学习路线的第一个项目！\n\n后续项目：\n1. 文档问答系统 (RAG)\n2. 智能任务助手 (Agent)\n3. 企业知识库系统 (完整应用)\n\n坚持学习，6个月后你就能胜任大模型应用工程师岗位！');
}

// 添加toast样式
const toastStyles = document.createElement('style');
toastStyles.textContent = `
.toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-size: 14px;
    font-weight: 500;
    z-index: 1000;
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.3s, transform 0.3s;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.toast.show {
    opacity: 1;
    transform: translateY(0);
}

.toast-success {
    background-color: #10b981;
}

.toast-error {
    background-color: #ef4444;
}

.toast-info {
    background-color: #3b82f6;
}

.toast-warning {
    background-color: #f59e0b;
}
`;
document.head.appendChild(toastStyles);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.chatApp = new ChatApp();
    
    // 添加一些示例对话提示
    const examplePrompts = [
        "你好，介绍一下你自己",
        "Python是什么？",
        "帮我写一个简单的计算器函数",
        "什么是大模型应用开发？",
        "如何学习AI技术？"
    ];
    
    // 随机显示一个示例提示
    const input = document.getElementById('message-input');
    const randomPrompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
    input.placeholder = `例如：${randomPrompt} (按Shift+Enter换行，按Enter发送)`;
});