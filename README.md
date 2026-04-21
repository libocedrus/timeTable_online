# timeTable HTML/PWA

这是基于原 `Qt_code` 重构出的移动端版本，目标是：

- 适配 iPhone 17 Pro Max 的单列触屏布局
- 保留植物、动物、鱼、加工器四大模块
- 保留首次/中途计算与 5 天统计
- 删除提醒事项与进度条逻辑

## 运行方式

直接在本地启动一个静态文件服务即可，例如：

```bash
cd /Users/xiaonan/Desktop/hsd/timeTable/html_code
python3 -m http.server 4173
```

然后用浏览器打开：

`http://localhost:4173`

手机调试时可以把目录挂到同一局域网静态服务，或先用桌面 Safari 检查布局。
