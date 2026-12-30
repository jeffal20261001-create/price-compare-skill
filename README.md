# 四平台比价 · price-compare

给 WorkBuddy 和豆包使用的中文购物比价规则。输入商品名、型号或购物截图，比较淘宝（含天猫）、京东、拼多多和闲鱼。分别列出全新、二手和有条件的价格，保留商品链接和核价依据。

## 一句话安装（Mac）

在 WorkBuddy 本地任务或豆包电脑版「工作 → 本地电脑」新建任务，发送同一句话。

> 请读取 https://github.com/jeffal20261001-create/price-compare-skill 首页，按当前客户端执行“一句话安装”并自检。我同意安装四平台比价助手、配套工具和缺少的 Ego-Lite，登录和授权由我本人确认。

需要能访问 GitHub 和执行本机命令。手机、普通聊天和云端环境不能用这个入口安装到你的电脑。豆包会打开官方分享页，请确认添加插件。已经添加过就不用重复添加。安装完成后可在新任务中选中「四平台比价助手」试问：

> 帮我查 iPhone 18 Pro 256GB 国行，颜色不限。四个平台哪里买最便宜？闲鱼二手单独列，告诉我能省多少钱。

### 给执行安装的助手

仅在用户请求安装时执行。根据你所在的客户端选择参数，WorkBuddy 用 `workbuddy`，豆包用 `doubao`。不要根据设备上装了哪些应用猜测。无法识别时请询问，禁止同时安装两端。确认当前任务能在用户本机运行 macOS 命令，否则说明缺少的能力。

用对应参数替换下面的 `CLIENT`，将整个代码块作为一个命令运行。安装器按固定版本下载并校验文件。不要跳过校验，不需要管理员权限。

```bash
/bin/bash -c '
set -euo pipefail
export PATH=/usr/bin:/bin:/usr/sbin:/sbin
test "$(uname -s)" = Darwin
d=$(mktemp -d)
trap "rm -rf -- \"\$d\"" EXIT
curl -fsSL --proto "=https" --proto-redir "=https" --connect-timeout 15 --max-time 120 --retry 2 https://raw.githubusercontent.com/jeffal20261001-create/price-compare-skill/8e5a4bc9039ca383deb13e0c91531830e96219f4/install-mac.command -o "$d/install"
echo "3304907776f8522c8ae54151a9a6065601f6b0f6f94c0b87de6fbe22956432bc  $d/install" | shasum -a 256 -c -
bash "$d/install" "$1"
' install CLIENT
```

安装器已包含本机自检。首次打开 Ego-Lite 时等待用户完成设置，若提示尚未初始化，完成后重新执行同一命令。豆包能看到已添加的插件时，可在最后一条 bash 命令的 `"$1"` 后加 `--local-only` 跳过打开分享页。两端均可改用 `--check` 仅校验本机文件。

请分别报告本机检查结果和客户端中能否选到技能或插件。打开分享页不代表添加成功。首次查价时再按需提示本人登录，禁止索要密码、验证码或 Cookie。

## 先看登录和权限

**查询受限商品、会员价和账号优惠时，需要本人在助手使用的浏览器内登录对应平台。** 安装浏览器不会自动登录。系统授权、扫码和验证码由本人处理。查价一般不需要访问局域网设备，遇到提示请核对来源，不要一律允许。

[首次配置与断点续查](./SETUP.md) · [含安装助手的完整包](./price-compare.zip) · [免安装脚本的轻量包](./price-compare-lite.zip)

## 手动安装与其他环境

### WorkBuddy

下载 [price-compare.zip](./price-compare.zip)。进入「技能 → 添加技能 → 上传技能」，选择这个 ZIP。若已经安装，直接新开对话，选择「四平台比价」并发送上面的示例。不要上传 GitHub 的整个源码压缩包。[WorkBuddy 技能帮助](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)

可选用已配置的 ego-browser，也可使用助手自带的网页工具。在实际执行任务的浏览器里登录，各客户端之间可能不共享登录状态。

### 豆包电脑版 · Mac

[添加四平台比价助手](https://www.doubao.com/share-plugin/qf1jonkv0kwibs19iroeyhh481vztr74) → 豆包工作 → 本地电脑 → 新建任务，输入 @四平台比价助手 并选中，然后发送：

> 请初始化四平台比价助手。我同意安装 Mac 配套工具，缺少 Ego-Lite 时从官方下载安装。需要登录和权限时请等我确认，完成后帮我比价小米智能摄像机 4 室内 4K 单机。

可换成其他商品。需要支持本地命令的 Mac 版豆包。已验证公开包下载、校验、已有 Ego-Lite 的本机安装和四站列表查询。未在其他人的全新 Mac 上完成豆包端到端测试。之前已添加旧版的用户可重新打开链接获取新版。

[Mac 配套包 2.1.0](./doubao-desktop/price-compare-mac-2.1.0.zip) · [安装说明](./doubao-desktop/README.md) · [查看安装命令](./doubao-desktop/bootstrap-mac.txt)

### 豆包普通对话

- 普通对话打开 [doubao.txt](./doubao.txt)，复制全文，在末尾加上商品名，整段发送。可用联网搜索时开启搜索，只能读图片时附上打码的商品截图。新对话需要重新提供规则。
- 如果有「创建技能」入口，可发送“请把以下规则创建为名叫四平台比价的技能，保留同款核对、价格计算、来源标注和登录受限处理”，再附上 doubao.txt。创建后用新对话测试。[豆包官方开发准备](https://open.doubao.com/document/plugin-docs-center/build/preparation)

普通聊天不要求开发者账号。此仓库不包含豆包商店上架申请，也不保证所有版本可直接导入 ZIP。

## 它如何判断便宜

1. 先锁定同款。广告同时写两代手机，以商品实际选中的规格为准。
2. 核算应付金额。券后价不重复扣券，运费计入，地区补贴、会员、新客、现场激活等条件单列。
3. 分开比较新品和二手。无法确认的历史低价不参与当前排名。每个平台都给出证据或缺失原因。

WorkBuddy 版和普通文字版提供比价指令。豆包 Mac 版另有本地工具，读取购物网站的可见列表，无需额外 API 密钥。它能看到什么取决于使用它的助手、浏览器权限和平台限制。请不要提交密码、验证码、Cookie 或未打码的个人信息。不会自动下单。

## 测试与修改

先用 [离线算价题和真实网页测试](./TEST.md) 验证，再看实际购买页。价格随时间、地区和账号变化。客户端导入及实时报价仍需在自己的环境验证。

编辑 [price-compare/SKILL.md](./price-compare/SKILL.md)，运行 `python3 build.py` 即可重新生成上传包和豆包指令。使用技能无需 Python。修改后用 python3 test_package.py 检查包内容。
