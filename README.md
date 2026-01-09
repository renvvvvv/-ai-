# Field Demo - 字段捷径插件

一个基于飞书多维表格的字段捷径插件，支持通过第三方AI API进行智能字段处理。

**作者**: renvvvvv

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 环境配置
复制环境变量模板并配置：
```bash
cp .env.example .env
cp config.example.json config.json
```

在 `.env` 文件中配置您的API密钥：
```env
YUNWU_API_KEY=your_actual_api_key_here
```

在 `config.json` 文件中配置认证信息：
```json
{
    "authorizations": [
        {
            "username": "your_actual_username",
            "password": "your_actual_password"
        }
    ]
}
```

### 3. 运行项目
```bash
# 启动服务器
npm start

# 开发模式测试
npm run dev
```

## 📦 发布

运行以下命令创建发布包：
```bash
npm run pack
```

这将在 `output/` 目录下生成 `output.zip` 文件。

## ⚠️ 安全注意事项

- **不要**将 `.env` 和 `config.json` 文件提交到版本控制
- **不要**在代码中硬编码API密钥或密码
- 定期更换API密钥和认证凭据
- 在生产环境中使用强密码

## 🔧 配置说明

### API密钥获取
1. 访问 [yunwu.ai](https://yunwu.ai) 
2. 注册账户并获取API密钥
3. 将密钥配置到 `.env` 文件中

### 环境变量
- `YUNWU_API_KEY`: 第三方AI API的访问密钥
- `NODE_ENV`: 运行环境 (development/production)

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。