# 豆包 Mac 版四平台比价助手

在 Mac 豆包工作里选择「本地电脑」，添加四平台比价助手，发送下面这句。

> 请初始化四平台比价助手。我同意在本机安装配套工具，并在缺少 Ego-Lite 时从官方下载安装。需要登录或权限时停下来让我确认，完成后帮我查小米智能摄像机 4 室内 4K 标准版，四个平台分别多少钱？

换成想查的商品即可。若豆包只显示网页版或不支持本地执行，可下载 [Mac 配套包](./price-compare-mac-2.1.0.zip)，解压后检查并运行 install-mac.command。需要联网上 GitHub 和官方 CDN。若收到系统安全提示，先核对来源，勿关闭安全保护。旧版插件副本须重新添加新版。此版仅适配 macOS，未验证其他用户的客户端能否自动运行安装指令。

## 安装与权限

- 解压安装到 ~/Documents/Codex/price-compare-ego，保留本工具的旧回执，不覆盖无安装标记的同名目录。直接使用 Ego-Lite 的运行环境，无需单独安装 Node.js，不改全局 npm。
- 缺少浏览器时从 cdn.ego.app 下载并核验 macOS 应用签名，安装到 ~/Applications。首次引导和系统授权由本人完成。Ego-Lite 可能接入本机已有助手。
- 四家商城登录互相独立。本人在 Ego-Lite 内扫码或验证，不向聊天发送密码、二维码、Cookie。若等待首次引导超时，完成设置后说「继续安装」。如果已进入商城登录页，完成后在原会话说「继续比价」。
- 查询只读取可见搜索列表。商品关键词、价格、标题与商品链接交给豆包处理。各站最多六条候选，非全网最低。核实规格、补贴资格、成色与运费，最终以结算页为准。

## 核验

安装后运行 ~/Documents/Codex/price-compare-ego/price-compare-ego doctor 检查版本。查询输出 PRICE_JSON，包括本次 id、UTC 时间、各站结果和交接状态。可在安装目录 receipts 中按编号核对四站状态及数量。回执不含商品名或账号。卸载配套工具时仅移除带 .price-compare-install 标记的该目录。Ego-Lite 可独立保留。

开发测试请运行 node --test tests/check.cjs。配套包包含两个安装脚本、cli/price-compare-ego、cli/reader.cjs 和 cli/round.cjs。个人插件单独分享，安装包不含账号、私有工程绑定或浏览器二进制文件。
