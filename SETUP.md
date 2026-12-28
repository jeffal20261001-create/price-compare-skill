# 首次配置与断点续查

**要查账号优惠，请本人在助手实际使用的浏览器里登录相应商城。** 手机 App 或其他浏览器里已登录，不代表这里已登录。Ego-Lite 自身无需注册。公开页面可能免登录，具体价格、会员券、地区补贴有时登录后才显示。

## 一次配置

1. 在 WorkBuddy 上传 price-compare.zip，发「初始化四平台比价，先检查环境。缺少 Ego-Lite 时我同意从官方下载安装，请帮我打开四个平台做登录检查」。若只需公开搜索或读截图，用轻量包即可。
2. 安装助手从 cdn.ego.app 按系统下载，校验发布者后安装或打开安装向导。Mac Intel 和 Apple 芯片支持，Windows x64 使用 PowerShell。安装向导、系统提权和第一次设置需要本人确认。安装 Ego-Lite 可能给已检测到的助手添加 ego-browser 技能。其他系统、无本机执行权限或脚本受限时可用[官网下载页](https://www.egolite.ai/zh-cn/download)，不要关闭安全防护。
3. 在 Ego-Lite 分别打开 [淘宝](https://www.taobao.com/)、[京东](https://www.jd.com/)、[拼多多](https://mobile.yangkeduo.com/)、[闲鱼](https://www.goofish.com/)。有登录要求时本人扫码或在平台内登录，不要把密码、验证码、二维码或 Cookie 发给助手。只需查一个平台时可以只登录那一家。
4. 看到「允许查找或连接本地网络上的设备」时，先核对发起请求的网站。查商品通常无需扫描局域网，不确定时先拒绝，再试能否正常查看。它和系统安装确认、购物账号登录是不同的权限。不要全局放开访问。若页面提供记忆选择，可由本人决定是否仅对该站点保存。
5. 回到原对话说「已处理，继续比价」或「跳过淘宝，先给其他结果」。助手应保留已查报价，只重查缺项。账号过期、站点验证或系统弹窗仍可能打断后续任务。

## 手动运行安装助手

从完整技能包解压后，在含 SKILL.md 的目录执行。脚本默认询问是否下载，已装则验证后打开。只检查时 Mac 追加 --check，Windows 追加 -Mode Check。返回 3 仅代表常用路径未找到。签名失败请停止，并从官方核对安装来源，勿强制运行。

macOS

```sh
bash ./scripts/setup-mac.command
```

Windows x64（PowerShell）

```powershell
powershell.exe -NoProfile -File .\scripts\setup-windows.ps1
```

如果系统阻止脚本，请直接使用官网下载页。完成引导后重新打开助手，检查能否运行 `ego-browser skill`。能读取指南只表明命令可用，平台是否登录要看实际页面。

豆包普通聊天没有本地执行能力时，请用 doubao.txt 加商品名，或提供已遮挡个人信息的截图。即使电脑装了 Ego-Lite，也不能保证豆包能操作它。
