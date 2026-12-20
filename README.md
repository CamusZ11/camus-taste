## Camus's Taste

把平时收藏的网页、功能图和文字，变成下次创作时可以参考的具体判断。

选了 C 的渠道构成，可能只因为横条更容易比较占比。喜欢深色背景吗？还不知道。Camus's Taste 记下这次选择，由你决定哪些判断值得长期保留。

![示例看板中选用 A 的指标区、B 的趋势图和 C 的渠道构成](docs/compare.png)

## 在本机试用

使用 Python 3.11 或更新版本。以下命令适用于 macOS 和 Linux 的终端。

```sh
git clone https://github.com/CamusZ11/camus-taste.git
cd camus-taste
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
./camus-taste serve
```

打开 [Camus's Taste](http://127.0.0.1:18436/)，点选三个方案的不同区块，再点「生成融合稿」。示例赛马和手动管理偏好可以离线使用。按 Ctrl+C 停止服务。

### 安装浏览器插件

1. 保持本地服务运行，打开 Chrome 或 ego lite 的扩展管理页
2. 开启开发者模式，点「加载已解压的扩展程序」
3. 选择仓库中的 [extension](extension) 文件夹，保留这个目录
4. 在普通网页打开插件，选取元素、框选截图、保存文字或网址
5. 打开「灵感收藏」查看拆解，必要时修改分类或批注

在 X 帖子下方点四角星可收藏正文和配图。图片受限时会提示缺失，可改用框选。收藏当前网页只截取可见区域。仅存网址时，模型依据标题和域名粗分，不会打开链接。

### 取回原文和代码

- 选取网页元素或收藏当前网页时，插件提取可见区域的静态 HTML 和行内 CSS
- 「网页实采」保留元素层级和计算样式，「AI 组件」是根据它精简的独立片段
- 框选截图、上传图片和 X 配图中的界面可以生成「AI 复刻」，可按编号对照原图
- 在详情中切换预览和代码，点「复制 HTML」可同时复制样式
- 文字和帖子可复制原文，最长保留 64000 个字符，超长内容会标注

静态片段不包含原站脚本、表单值、外部图片或字体资源。复杂布局、遮挡、伪元素和动态效果可能与原图有差异。采集范围过大时建议改用「选取网页元素」。旧版本未保存的 DOM 无法从截图找回。

### 启用自动整理

先安装并登录 [Codex CLI](https://developers.openai.com/codex/cli/)，确保启动服务的终端能运行下面两条命令。

```sh
codex --version
codex login status
```

每条浏览器收藏或上传图片会调用一次或多次 Codex CLI，使用 **gpt-6.1-terra** 和 **high**。需要账号有相应模型权限。失败会重试，仍失败可在详情点「重新整理」。不自动切换模型。

### 接入创作助手

支持 Skill 的助手可以使用 [personal-taste](skills/personal-taste/SKILL.md)。在仓库根目录运行以下命令来创建用户级软链接。已有同名文件时请保留原配置。

```sh
mkdir -p "$HOME/.local/bin" "$HOME/.agents/skills"
ln -s "$PWD/camus-taste" "$HOME/.local/bin/camus-taste"
ln -s "$PWD/skills/personal-taste" "$HOME/.agents/skills/personal-taste"
```

要求助手「按 personal-taste 给我的月报做三种开头，按段落让我选」。也可以直接用终端提交一组文字方案。

```sh
echo '{"title":"月报开头","parts":[{"label":"首句","variants":["本月订单量增长了 12%。","新增订单主要来自复购。","为什么复购增长了？"]}]}' | ./camus-taste submit 个人 text
```

打开命令返回的链接，选定并生成融合稿后运行以下命令。

```sh
./camus-taste result 个人 text
./camus-taste brief 个人 text
```

需要复用代码时，用 `./camus-taste source 个人 web --id 收藏ID`，其中 ID 和领域来自 `brief` 返回的素材。原文与静态片段按项目权限读取，代码不会自动加入长期偏好。

网页按区块选，功能图按节点和连线选，文字按句子和段落选。助手负责准备方案，网页负责比较和记录。只有确认过的偏好进入创作要求。日常对话中的反馈需要助手调用 Skill 提交。

## 数据与隐私

- 服务只监听本机 127.0.0.1，默认端口为 18436，插件使用固定端口
- 默认数据目录为 `~/.local/share/personal-taste`，可通过 `TASTE_DATA_DIR` 指定新目录
- 备份时先停止服务，保存目录下的 `taste.sqlite3` 和 `captures/`
- 项目之间默认隔离原始素材，打开「允许跨项目」后其他项目可以引用
- 项目隔离用于控制助手引用，同一系统账号上的程序仍可访问本机数据
- 自动整理会向 Codex 提交单条素材的标题、域名、正文、图片、样式、静态 HTML 片段、评价和批注
- 截图和文字不会自动脱敏，请勿收藏凭据、私人通信或无权提交的资料
- 撤销可移除本机收藏，无法撤回已发出的模型请求
- 采集器在 X 注入收藏按钮，并按需从图片域名读取配图
- 扩展清单中的公开密钥用来固定扩展 ID，重新生成时须同步服务端的来源配置

## 开发

服务源码在 [center](center)，浏览器插件采用 Manifest V3。无需 T3 Code 或前端构建工具。运行以下命令可用临时数据库执行离线测试。

```sh
.venv/bin/python -m unittest discover -s tests
```

代码采用 [MIT 许可](LICENSE)。请勿在公开问题或提交里包含真实收藏、截图或账号信息。
