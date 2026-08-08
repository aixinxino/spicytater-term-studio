# 词条创作工作台

这是官网术语库公开前台的离线创作版本。外观、封面、目录、词条正文、互动演示和答题使用官网同一套组件与样式，但不连接后台、Go API、数据库或用户系统。

## 启动

```powershell
npx pnpm@10.5.0 install
npx pnpm@10.5.0 dev
```

打开 `http://127.0.0.1:5175`。

- 首页：`/`
- 内容目录：`/catalog`
- 前端示例：`/frontend`

## 创建词条

```powershell
npx pnpm@10.5.0 run new -- api "API" "后端与接口"
```

编辑 `content/assigned/api` 下的规格文件，重新启动开发服务后即可进入 `/api` 预览。

协作者开始写内容前，请先阅读：

- [参与词条创作](CONTRIBUTING.md)：认领和提交入口。
- [词条开发手册](docs/词条开发手册.md)：完整内容结构、动画、互动、布局、答题、验收和安全规则。
- [词条创作说明](docs/词条创作说明.md)：常用正文格式速查。

## 检查与导出

```powershell
npx pnpm@10.5.0 run check -- api
npx pnpm@10.5.0 run export -- api
```

## 安全边界

- 不要添加官网后台或后端源码。
- 不要添加 `.env`、SQL、数据库、日志、Cookie、Token 或用户资料。
- 所有例子使用虚构人物和固定演示数据。
- 本项目没有正式发布能力，发布由官网项目维护者完成。
