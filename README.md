# timeTable Online

`timeTable Online` 是 `timeTable` 的网页/PWA 版本，面向 iPhone Safari 使用，保留了原 Qt 工程中的四大模块计算功能：

- 植物
- 动物
- 鱼
- 加工器

当前版本保留：

- 首次种植浇水 / 中途计算
- 时间快速调整
- 中途 `hh:mm:ss` 输入
- 结果时间表
- `xx小时xx分钟之后`
- `5天统计`

当前版本不包含：

- 提醒事项
- 进度条
- macOS 脚本逻辑

## 在线地址

GitHub Pages 部署完成后，默认访问地址通常为：

```text
https://libocedrus.github.io/timeTable_online/
```

## 本地预览

在本地启动静态服务：

```bash
cd /Users/xiaonan/Desktop/hsd/timeTable/html_code
python3 -m http.server 4173
```

浏览器打开：

```text
http://localhost:4173
```

局域网手机访问时，可打开：

```text
http://你的Mac局域网IP:4173
```

## GitHub Pages 发布

GitHub Pages 设置建议：

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/ (root)`

仓库根目录中应直接包含：

- `index.html`
- `manifest.webmanifest`
- `sw.js`
- `styles/`
- `scripts/`
- `assets/`
- `data/`

不要在仓库根目录外面再多套一层 `html_code/`，否则 Pages 可能找不到 `index.html`。

## 更新发布流程

如果当前仓库根目录就是网页文件，更新步骤如下：

```bash
git add .
git commit -m "Update site"
git push
```

GitHub Pages 会自动重新部署。

如果你是从本地工程目录重新同步到发布目录，再推送，推荐流程：

```bash
cd /你的发布仓库目录
cp -R /Users/xiaonan/Desktop/hsd/timeTable/html_code/* .
git add .
git commit -m "Update site"
git push
```

## iPhone 使用方式

1. 用 Safari 打开 GitHub Pages 地址
2. 点击分享按钮
3. 选择“添加到主屏幕”
4. 以后可像网页 App 一样打开

## 说明

该项目优先保证：

- 中国大陆环境下可直接浏览
- iPhone Safari 适配
- 与原 Qt 工程计算逻辑尽量一致

若发现结果与 Qt 版不一致，应优先检查：

- 中途输入的时分秒
- 当前选择的时长
- 提前量或水分维持时间增加比例
- 当前设备时间与时区
