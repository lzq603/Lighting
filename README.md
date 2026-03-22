# AI灵感集 - AI应用创意共享与连接平台

<p align="center">
  <img src="frontend/images/logo.png" alt="AI灵感集 Logo" width="200" height="200">
  <br>
  <strong>连接创意与技术的AI应用创意平台</strong>
</p>

<p align="center">
  <a href="#项目简介">项目简介</a> •
  <a href="#核心功能">核心功能</a> •
  <a href="#技术架构">技术架构</a> •
  <a href="#快速开始">快速开始</a> •
  <a href="#API文档">API文档</a> •
  <a href="#部署指南">部署指南</a>
</p>

## 📋 项目简介

**AI灵感集**是一个专注于连接"创意"与"技术"的微信小程序平台，旨在解决当前AI应用开发领域的信息断层问题：

### 🎯 项目背景
随着大语言模型和多模态AI技术的普及，越来越多人希望利用AI解决实际问题，但存在明显的信息断层：
- **创意人群**（产品/业务/普通用户）：有大量AI应用想法，但缺乏技术实现能力
- **技术人员**（开发者/算法工程师）：拥有技术能力，但苦于找不到合适的应用场景

### 🎯 项目目标
打造一个轻量级的微信小程序，作为AI应用创意的共享与连接平台：
1. **沉淀创意**：提供结构化工具，让用户方便地记录和分享AI应用点子
2. **需求验证**：通过点赞、评论、收藏等互动，帮助创意人初步验证市场需求
3. **连接技术与创意**：为技术人员提供发现可落地项目的渠道，撮合双方合作

## 👥 用户角色

| 角色 | 描述 | 核心诉求 |
|------|------|----------|
| **灵感提供者** | 有AI应用想法但不懂技术的产品经理、业务人员、学生、普通用户 | 记录灵感、获得反馈、找到技术合伙人 |
| **技术探索者** | 开发者、算法工程师、技术爱好者 | 发现好点子、展示技术能力、寻找项目加入 |
| **普通浏览者** | 对AI感兴趣的用户，想看看有什么新奇的AI应用 | 浏览灵感、给自己启发、为自己需要的功能投票 |
| **平台管理员** | 运营人员 | 审核内容、管理用户、数据统计、维护社区氛围 |

## 🚀 核心功能

### 1. 灵感广场
- **灵感信息流**：展示用户发布的灵感列表，支持最新、最热排序
- **分类筛选**：按技术领域（NLP/CV/AIGC等）、应用场景（办公/教育/生活等）筛选
- **智能搜索**：根据标题、描述关键词搜索灵感
- **个性化推荐**：基于用户兴趣和行为推荐相关灵感

### 2. 灵感发布
- **结构化表单**：按照预设模板填写灵感（背景痛点、解决方案、目标用户、核心功能、技术猜想、竞品分析）
- **相似灵感提示**：发布时自动检测相似已有创意，避免重复
- **AI辅助填写**：调用大模型，根据用户输入的关键词自动生成描述建议
- **首次登录奖励**：新用户首次登录赠送50积分，鼓励参与

### 3. 灵感详情
- **完整信息展示**：展示所有字段，包括发布者信息、发布时间
- **互动操作**：点赞、评论、收藏、分享
- **需求验证数据**：显示点赞数、评论数、收藏数，"我也需要"按钮
- **相似灵感推荐**：显示与本灵感相似的其它创意
- **联系发布者**：技术探索者可通过私信联系灵感提供者（消耗积分）

### 4. 个人中心
- **我的发布**：管理自己发布的灵感，可编辑、删除、更新项目状态（寻找中/组队中/已落地）
- **我的收藏**：收藏的灵感列表
- **我的关注**：关注的用户列表
- **技术档案**：技术人员可填写技术栈、项目经验、联系方式（是否公开）
- **积分系统**：显示积分、认证状态、积分明细，支持积分兑换和消耗

### 5. 消息系统
- **私信功能**：用户之间发送站内信，支持文字和图片
- **系统通知**：审核结果通知、系统公告、积分变动提醒
- **消息管理**：消息列表、未读消息提醒、消息删除

### 6. 灵感反推器（特色功能）
- **交互式问卷**：通过几个问题引导用户生成个性化AI灵感
- **AI智能生成**：调用大模型生成结构化的AI灵感描述
- **一键发布**：生成结果后可一键发布到广场，表单自动填充

### 7. 灵感创意AI评估（特色功能）
- **多维度分析**：从创新性、可行性、市场需求、技术难度、商业价值等维度分析灵感
- **雷达图展示**：使用Echarts生成可视化雷达图，直观展示评估结果
- **积分消耗**：查看评估结果需要消耗积分，评估结果所有用户共享
- **历史记录**：保存评估历史，支持对比分析

## 🏗️ 技术架构

### 后端技术栈
- **框架**: Django 4.2 + Django REST Framework
- **数据库**: MongoDB (主数据库) + SQLite (Django配置)
- **AI集成**: LangChain + OpenAI API
- **认证**: JWT Token + 微信登录
- **文件存储**: 本地文件系统（支持头像上传）
- **API文档**: Django REST Framework自动生成

### 前端技术栈
- **框架**: 微信小程序原生开发
- **UI组件**: 自定义组件 + 微信原生组件
- **图表库**: ECharts for 微信小程序
- **网络请求**: 封装wx.request，支持Token自动刷新
- **状态管理**: 页面级状态管理 + 全局配置

### 项目结构
```
Lighting/
├── backend/                    # Django后端
│   ├── ai/                    # AI模块（评估、辅助）
│   ├── inspirations/          # 灵感模块
│   ├── interactions/          # 互动模块（点赞、评论、收藏）
│   ├── points/               # 积分模块
│   ├── user_messages/        # 消息模块
│   ├── users/                # 用户模块
│   ├── utils/                # 工具类
│   └── backend/              # Django配置
├── frontend/                  # 微信小程序前端
│   ├── api/                  # API封装
│   ├── components/           # 公共组件
│   ├── images/               # 图片资源
│   ├── libs/                 # 第三方库
│   ├── pages/                # 页面文件
│   └── utils/                # 工具函数
└── README.md                 # 项目文档
```

## 🚀 快速开始

### 环境要求
- Python 3.8+
- Node.js 14+
- MongoDB 4.4+
- 微信开发者工具

### 后端部署

1. **克隆项目**
```bash
git clone <repository-url>
cd Lighting
```

2. **创建虚拟环境**
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. **安装依赖**
```bash
cd backend
pip install -r requirements.txt
```

4. **配置环境变量**
创建 `.env` 文件：
```env
# MongoDB配置
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=ai_inspiration

# 微信小程序配置
WECHAT_APP_ID=your_app_id
WECHAT_APP_SECRET=your_app_secret

# OpenAI配置（可选）
OPENAI_API_KEY=your_openai_key
```

5. **初始化数据库**
```bash
python manage.py migrate
python manage.py createsuperuser
```

6. **运行开发服务器**
```bash
python manage.py runserver
```

### 前端部署

1. **安装微信开发者工具**
- 下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

2. **导入项目**
- 打开微信开发者工具
- 选择"导入项目"
- 项目目录选择 `frontend` 文件夹
- AppID使用测试号或自己的AppID

3. **配置API地址**
修改 `frontend/config.js`：
```javascript
const config = {
  apiBaseUrl: 'http://localhost:8000/light/api',
  // 其他配置...
};
```

4. **编译运行**
- 点击"编译"按钮
- 在模拟器中查看效果

## 📚 API文档

### 认证相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/auth/login/` | POST | 微信登录 | `code`, `nickname`, `avatar` |
| `/auth/profile/` | GET | 获取用户信息 | `Authorization: Bearer <token>` |
| `/auth/verify-token/` | POST | 验证Token | `token` |
| `/auth/stats/` | GET | 用户统计信息 | `Authorization: Bearer <token>` |

### 灵感相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/inspirations/` | GET | 获取灵感列表 | `page`, `page_size`, `sort`, `tags` |
| `/inspirations/` | POST | 发布灵感 | 灵感表单数据 |
| `/inspirations/{id}/` | GET | 获取灵感详情 | `id` |
| `/inspirations/hot/` | GET | 热门灵感 | `period` (24h/7d/30d) |
| `/inspirations/tags/` | GET | 获取标签列表 | - |

### 互动相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/inspirations/{id}/like/` | POST | 点赞/取消点赞 | `id` |
| `/inspirations/{id}/comment/` | POST | 评论灵感 | `content` |
| `/inspirations/{id}/collect/` | POST | 收藏/取消收藏 | `id` |
| `/comments/{id}/` | DELETE | 删除评论 | `id` |

### 积分相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/points/rules-with-limits/` | GET | 获取积分规则 | - |
| `/points/logs/` | GET | 获取积分记录 | `page`, `page_size` |
| `/points/summary/` | GET | 积分统计 | - |

### AI相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/ai/assist/` | POST | AI辅助填写 | `keywords`, `category` |
| `/ai/evaluate/` | POST | AI评估灵感 | `inspiration_id` |
| `/ai/evaluation-history/` | GET | 评估历史 | `inspiration_id` |

### 消息相关
| 端点 | 方法 | 描述 | 参数 |
|------|------|------|------|
| `/messages/` | GET | 获取消息列表 | `page`, `page_size` |
| `/messages/{user_id}/` | GET | 获取对话历史 | `user_id`, `page`, `page_size` |
| `/messages/{user_id}/` | POST | 发送消息 | `content`, `type` (text/image) |

## 🔧 部署指南

### 生产环境部署

1. **服务器要求**
- Ubuntu 20.04+ / CentOS 7+
- 2GB+ RAM
- 20GB+ 磁盘空间
- 公网IP地址

2. **安装依赖**
```bash
# 安装Python和pip
sudo apt update
sudo apt install python3-pip python3-venv nginx

# 安装MongoDB
sudo apt install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

3. **部署后端**
```bash
# 克隆代码
git clone <repository-url>
cd Lighting/backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 生产环境设置
export DJANGO_SETTINGS_MODULE=backend.settings_production
export SECRET_KEY=your_secret_key_here

# 收集静态文件
python manage.py collectstatic --noinput

# 数据库迁移
python manage.py migrate
```

4. **配置Gunicorn**
```bash
# 安装Gunicorn
pip install gunicorn

# 创建Gunicorn服务文件
sudo nano /etc/systemd/system/gunicorn.service
```

Gunicorn服务配置：
```ini
[Unit]
Description=gunicorn daemon
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/Lighting/backend
ExecStart=/path/to/Lighting/backend/venv/bin/gunicorn \
          --access-logfile - \
          --workers 3 \
          --bind unix:/run/gunicorn.sock \
          backend.wsgi:application

[Install]
WantedBy=multi-user.target
```

5. **配置Nginx**
```bash
sudo nano /etc/nginx/sites-available/ai_inspiration
```

Nginx配置：
```nginx
server {
    listen 80;
    server_name your_domain.com;

    location = /favicon.ico { access_log off; log_not_found off; }
    
    location /static/ {
        root /path/to/Lighting/backend;
    }
    
    location /media/ {
        root /path/to/Lighting/backend;
    }
    
    location / {
        include proxy_params;
        proxy_pass http://unix:/run/gunicorn.sock;
    }
    
    location /light/api/ {
        include proxy_params;
        proxy_pass http://unix:/run/gunicorn.sock;
    }
}
```

6. **启动服务**
```bash
# 启动Gunicorn
sudo systemctl start gunicorn
sudo systemctl enable gunicorn

# 启动Nginx
sudo systemctl restart nginx
```

### SSL证书配置（HTTPS）
```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your_domain.com

# 自动续期
sudo certbot renew --dry-run
```

## 📊 积分系统规则

### 积分获取规则
| 操作 | 积分 | 每日上限 | 描述 |
|------|------|----------|------|
| 首次登录 | +50 | 1次 | 新用户欢迎奖励 |
| 发布灵感 | +5 | 1次 | 鼓励内容创作 |
| 点赞灵感 | +1 | 3次 | 鼓励互动 |
| 评论灵感 | +2 | 3次 | 鼓励深度交流 |
| 收到点赞 | +1 | 无限制 | 内容质量奖励 |

### 积分消耗规则
| 操作 | 积分 | 每日上限 | 描述 |
|------|------|----------|------|
| 联系发布者 | -5 | 5次 | 建立合作联系 |
| AI辅助填写 | -5 | 无限制 | 使用AI功能 |
| 查看AI评估 | -10 | 无限制 | 查看详细评估报告 |

### 积分等级体系
| 等级 | 所需积分 | 特权 |
|------|----------|------|
| 新手 | 0-100 | 基础功能 |
| 活跃用户 | 101-500 | 优先展示、更高每日限额 |
| 核心贡献者 | 501-2000 | 专属标识、客服优先 |
| 社区领袖 | 2000+ | 平台合作机会、定制功能 |

## 🎯 业务价值

### 对创意人群
- **降低门槛**：无需技术背景即可展示AI应用想法
- **验证需求**：通过社区反馈验证创意的市场需求
- **找到伙伴**：直接连接技术人才，将想法变为现实
- **学习成长**：了解AI技术趋势和应用场景

### 对技术人员
- **发现机会**：找到有潜力的AI应用项目
- **展示能力**：建立技术档案，展示专业技能
- **参与创新**：参与前沿AI应用开发
- **获得收益**：通过技术合作获得项目收益

### 对平台
- **积累数据**：建立AI应用创意数据库
- **建立生态**：连接创意与技术，形成良性循环
- **商业变现**：通过增值服务、技术对接等实现盈利
- **行业影响**：成为AI应用创新领域的重要平台

## 🤝 贡献指南

### 开发流程
1. Fork本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

### 代码规范
- 后端：遵循PEP 8 Python代码规范
- 前端：遵循微信小程序开发规范
- 提交信息：使用约定式提交 (Conventional Commits)
- 文档：及时更新相关文档

### 测试要求
- 新增功能需包含单元测试
- 修改现有功能需确保测试通过
- 提交前运行完整测试套件

## 📞 联系方式

- **项目负责人**：AI灵感集团队
- **问题反馈**：GitHub Issues
- **商务合作**：contact@ai-inspiration.com
- **技术讨论**：Discord/微信群

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

感谢所有为AI灵感集项目做出贡献的开发者、设计师和测试人员！

---

<p align="center">
  <strong>让每一个AI灵感都有机会发光</strong>
  <br>
  <em>创意无限，技术赋能</em>
</p>

## 📈 项目状态

### 已完成功能
✅ **用户系统**
- 微信登录/注册
- 用户信息管理
- 头像上传
- 首次登录赠送50积分

✅ **灵感系统**
- 灵感发布（结构化表单）
- 灵感广场（列表、筛选、排序）
- 灵感详情展示
- 相似灵感推荐

✅ **互动系统**
- 点赞、评论、收藏
- 互动状态管理
- 用户收藏列表

✅ **积分系统**
- 积分规则配置
- 积分记录管理
- 积分统计展示
- 首次登录奖励

✅ **消息系统**
- 私信功能
- 消息列表
- 对话历史

✅ **AI功能**
- AI辅助填写
- 灵感创意AI评估
- 评估历史记录

### 开发中功能
🔄 **优化改进**
- 性能优化
- 用户体验改进
- 代码重构

🔄 **扩展功能**
- 灵感反推器
- 更多AI评估维度
- 社区功能增强

## 🧪 测试指南

### 单元测试
```bash
cd backend
python manage.py test
```

### API测试
```bash
# 运行API测试脚本
python test_points_api_simple.py
python test_first_login_final.py
```

### 集成测试
```bash
# 运行完整流程测试
python test_full_flow.py
```

## 🔍 常见问题

### Q: 如何配置微信小程序？
A: 需要在微信公众平台注册小程序，获取AppID和AppSecret，然后配置到后端settings.py和前端config.js中。

### Q: MongoDB连接失败怎么办？
A: 确保MongoDB服务正在运行，检查MONGODB_URI配置是否正确。

### Q: AI功能无法使用？
A: 需要配置OpenAI API Key，可以在.env文件中设置OPENAI_API_KEY。

### Q: 前端无法连接后端API？
A: 检查后端服务器是否运行，以及前端config.js中的apiBaseUrl配置是否正确。

### Q: 如何重置用户密码？
A: 目前使用微信登录，无需密码。如需重置用户数据，可以通过MongoDB直接操作。

## 🔄 更新日志

### v1.0.0 (2024-03-22)
- ✅ 基础功能上线
- ✅ 用户系统完整实现
- ✅ 灵感发布与浏览
- ✅ 积分系统上线
- ✅ AI评估功能
- ✅ 消息系统

### v0.9.0 (2024-03-15)
- 🚀 项目初始化
- 🚀 基础架构搭建
- 🚀 核心模块开发

## 📖 相关文档

- [项目需求文档](./抖音视频文案_AI灵感集.md)
- [抖音推广文案](./抖音视频文案_AI灵感集_平和版.md)
- [Tabbar图标设计](./TABBAR_ICONS_SUMMARY.md)
- [API测试文档](./test_points_api_simple.py)

## 🌟 星星历史

[![Star History Chart](https://api.star-history.com/svg?repos=your-username/ai-inspiration&type=Date)](https://star-history.com/#your-username/ai-inspiration&Date)

---

**最后更新**: 2024年3月22日

**版本**: 1.0.0

**状态**: 🟢 生产就绪
