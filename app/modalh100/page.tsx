import type { Metadata } from 'next';
import { InfoPage } from '@/components/info-page';
import { ResourceActions } from '@/app/mac-windows/resource-actions';

export const metadata: Metadata = {
  title: 'Modal H100 视频生成脚本与实测教程',
  description: '用 Modal 单张 H100 跑 MiniMax H3，支持文生视频、图生视频和动作迁移。下载脚本，查看 720p 和 1080p 实测费用。',
  alternates: { canonical: '/modalh100' },
};

const macModal = '.venv/bin/modal';
const windowsModal = String.raw`.\.venv\Scripts\modal.exe`;
const windowsPython = String.raw`.\.venv\Scripts\python.exe`;

function PlatformCommands({ label, mac, windows }: { label: string; mac: string; windows: string }) {
  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <ResourceActions label={`Mac · ${label}`} value={mac} />
      <ResourceActions label={`Windows · ${label}`} value={windows} />
    </div>
  );
}

function ModalCommands({ label, args }: { label: string; args: string }) {
  return <PlatformCommands label={label} mac={`${macModal} ${args}`} windows={`${windowsModal} ${args}`} />;
}

const vlogScenes = [
  '客厅有米白布艺沙发、浅灰地毯、木地板和白色圆边几。白天，窗帘透入明亮的漫射光，面部曝光自然，双眼清晰对焦，头发和衣料的暗部保留细节。采用手机广角的质感，保留自然皮肤纹理，墙面和家具保持稳定。',
  '0–3 秒｜低机位推近。从腰部以下仰拍。她抬手整理脑后的头发，侧身看向镜头微笑。镜头缓慢上移，从半身推进到脸部近景。',
  '3–6 秒｜沙发旁俯拍。切到沙发斜上方。她侧坐在地毯上，手指轻碰下巴，随后放下手，扶着沙发边缘抬眼微笑。镜头随音乐节奏轻跳切一次。',
  '6–10 秒｜近距离比耶。切到头顶前上方。她仰头，在脸侧比耶，眨一下眼。随后放下手，把一缕头发拨到耳后，镜头缓慢靠近，以自然的微笑结束。',
  '轻快的纯音乐，无旁白、字幕和水印。避免过度磨皮、暗部发黑、手部畸形、漂浮发丝、墙面重影和切镜后变脸换装。',
].join('\n\n');

const vlogTextPrompt = [
  '10 秒，16:9 横屏。一位成年女性在客厅里拍摄日常 Vlog。她留着深棕长发，扎高马尾，穿深灰背心和白色长裤。全片只有她一人，脸、发型和穿搭在三个镜头里保持一致。',
  vlogScenes,
].join('\n\n');

const vlogReferencePrompt = [
  '10 秒，16:9 横屏。一位成年女性在客厅里拍摄日常 Vlog。以 <Picture 1> 确定她的脸、发型和妆容，以 <Picture 2> 确定身材比例和穿搭。全片只有她一人，三个镜头始终保持同样的长发、深灰背心和白色长裤。',
  vlogScenes,
].join('\n\n');

const resources = [
  {
    title: '模型与权重',
    links: [
      { label: 'MiniMax H3 官方模型', href: 'https://huggingface.co/MiniMaxAI/MiniMax-H3' },
      { label: 'ComfyUI 打包权重（Modal 脚本使用）', href: 'https://huggingface.co/Comfy-Org/MiniMax-H3' },
      { label: '博客提到的 Qwen3-VL NVFP4 文本编码器', href: 'https://huggingface.co/Momoking/Qwen3-VL-32B-Heretic-MiniMax-H3-NVFP4/tree/main' },
      { label: '文本编码器镜像 · 夸克网盘', href: 'https://pan.quark.cn/s/b0536491fe6a' },
      { label: '文本编码器 · 原作者备用下载', href: 'https://git.cloudeop.com/repo.php?id=27812b86' },
    ],
  },
  {
    title: '工作流与示例素材',
    links: [
      { label: '原作者的工作流 JSON（文生、图生、视频转视频）', href: 'https://pan.cloudeop.com/s/B6BDD56D2E6C7D8B' },
      { label: '白模动作参考视频（MP4）', href: 'https://www.freedidi.com/wp-content/uploads/2026/11/3.mp4' },
      { label: '博客提供的在线生成入口', href: 'https://www.avifp.com/w/w194' },
    ],
  },
  {
    title: '工具与原文',
    links: [
      { label: 'ComfyUI 官方下载', href: 'https://comfy.org/download/' },
      { label: 'LocModel 官方网站', href: 'https://locmodel.com/' },
      { label: '博客推荐的视频放大工具介绍', href: 'https://www.freedidi.com/17969.html' },
      { label: '零度博客原文（含完整提示词）', href: 'https://www.freedidi.com/26184.html' },
    ],
  },
];

export default function Model100Page() {
  return (
    <InfoPage title="Modal H100 视频生成" intro="用自己的 Modal 账户，在一张 H100 上运行 MiniMax H3，生成的 MP4 保存到本机。" backHref="/share" backLabel="返回好物分享">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2>下载网页工作台</h2>
        <p>ZIP 包含本机网页工作台、H100 检查、模型权重下载和视频生成脚本。首次配置后，在网页粘贴提示词即可出片。</p>
        <a href="/downloads/model100-modal-h100.zip" download className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold !text-white !no-underline hover:bg-blue-700">下载 MiniMax H3 工作台 ZIP</a>
        <a href="/downloads/model100-operation-guide.docx" download className="ml-4 font-semibold">下载 Mac 操作手册 Word</a>
      </section>
      <section aria-labelledby="model100-resources" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 id="model100-resources">模型、工作流与工具链接</h2>
        <p>这里集中收录零度博客提到的下载入口，并补充 MiniMax H3 官方权重。上方的 Modal 脚本包已指定单张 H100 使用的权重版本，可直接按脚本说明准备。</p>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {resources.map(group => (
            <div key={group.title} className="rounded-xl border border-slate-200 p-4">
              <h3>{group.title}</h3>
              <ul>
                {group.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-sm text-slate-600">Qwen3-VL NVFP4 是可选的文本编码器。完整视频工作流还需要 MiniMax H3 扩散模型和 VAE。上方的 H100 脚本已用 INT8 文本编码器实测出片。</p>
      </section>
      <section aria-labelledby="setup-guide">
        <h2 id="setup-guide">1. 登录 Modal 并确认工作区</h2>
        <ol>
          <li>注册完成后，打开 <a href="https://modal.com/">Modal 官网</a>，点 <strong>Log in</strong> 登录。</li>
          <li>进入 Dashboard 后，在左上角选择工作区。记住它的名称，稍后浏览器授权时还要选同一个。</li>
          <li>点顶部 <strong>Credits</strong> 看余额，再打开 <strong>Settings → Usage &amp; Billing</strong>，记下余额和上限。</li>
        </ol>
        <p><strong>Usage limit</strong> 包含 Credits。<strong>Spend limit</strong> 是抵扣后的净支出上限，我实测时为 $0。任务使用你自己工作区的 GPU 资格和额度。</p>
      </section>
      <section>
        <h2 id="download-and-unzip">2. 下载并解压工作台</h2>
        <p><a href="/downloads/model100-modal-h100.zip" download className="font-semibold">下载 MiniMax H3 工作台 ZIP</a>（<code>model100-modal-h100.zip</code>）。下载完成后，Mac 双击 ZIP，Windows 右键选「全部解压缩」。</p>
        <p>打开解压后能看到 <code>web_app.py</code>、<code>generate_video.py</code> 和 <code>prepare_weights.py</code> 的那层文件夹。这个文件夹就是教程里说的脚本目录。</p>
        <ul>
          <li><strong>Mac</strong>：按 Command + 空格，搜索并打开「终端」。输入 <code>cd</code> 加一个空格，把解压后的文件夹拖进终端，再按回车。</li>
          <li><strong>Windows</strong>：在资源管理器打开解压后的文件夹，在顶部地址栏输入 <code>powershell</code> 并按回车。</li>
        </ul>
        <PlatformCommands label="检查当前目录" mac="ls" windows="Get-ChildItem" />
        <p>列出 <code>web_app.py</code> 和 <code>prepare_weights.py</code> 就说明目录对了。后续只复制自己系统那一栏，粘贴到终端，按回车执行，多行命令按顺序执行。</p>
      </section>
      <section>
        <h2>3. 安装 uv 和 FFmpeg</h2>
        <p>Mac 没有 Homebrew 时先按 <a href="https://brew.sh/">Homebrew 官网</a>安装。Windows 找不到 <code>winget</code> 时，先安装或更新 Microsoft Store 的<a href="https://apps.microsoft.com/detail/9nblggh4nns1">应用安装程序</a>。</p>
        <PlatformCommands label="安装依赖" mac="brew install uv ffmpeg" windows={'winget install --id astral-sh.uv --exact\nwinget install --id Gyan.FFmpeg --exact'} />
        <p>安装完关闭终端，按第 2 步重新打开。已装好这两个工具的读者可以直接检查版本，两条都显示版本再继续。</p>
        <ResourceActions label="检查依赖版本（两种系统通用）" value={'uv --version\nffmpeg -version'} />
      </section>
      <section>
        <h2>4. 创建 Python 环境并安装 Modal</h2>
        <p>uv 可以下载缺少的 Python 3.12。先创建环境，等待终端返回提示符，再安装 Modal。</p>
        <ResourceActions label="创建 Python 3.12 环境（两种系统通用）" value="uv venv --python 3.12" />
        <PlatformCommands label="安装 Modal SDK" mac="uv pip install --python .venv/bin/python modal==1.6.4" windows={`uv pip install --python ${windowsPython} modal==1.6.4`} />
        <ModalCommands label="核对 Modal 版本" args="--version" />
        <p>看到 <code>modal client version: 1.6.4</code> 再继续。找不到 <code>.venv</code> 时，先按第 2 步确认目录，再运行环境创建命令。</p>
      </section>
      <section>
        <h2>5. 授权自己的账号并验证 H100</h2>
        <p>首次使用时运行授权命令。终端会打开浏览器或给出授权链接。登录后确认选的是第 1 步的工作区，完成授权，再回到终端。已配置正确工作区的读者可跳过授权。</p>
        <ModalCommands label="授权 Modal 工作区" args="setup" />
        <p>运行单卡检查。看到 <code>SMOKE PASS</code> 和 <code>NVIDIA H100</code> 表示检查通过，随后会显示 <code>App completed</code>。如果提示无权限或额度不足，回第 1 步确认工作区和 GPU 使用资格。</p>
        <ModalCommands label="检查 H100" args="run smoke_h100.py" />
      </section>
      <section>
        <h2>6. 下载模型权重</h2>
        <ModalCommands label="准备 MiniMax H3 权重" args="run prepare_weights.py" />
        <p>首次会在 Modal 端下载约 55.9 GB 权重并存入你的 Modal Volume。看到 <code>WEIGHTS READY</code> 和 <code>App completed</code> 再继续。以后用同一个工作区生成时可以复用。</p>
      </section>
      <section>
        <h2>7. 打开网页并生成第一条视频</h2>
        <p>Mac 在 Finder 双击 <code>启动视频工作台.command</code>。Windows 在资源管理器双击 <code>start-windows.cmd</code>。双击未启动时，在解压目录的终端执行对应的命令。</p>
        <PlatformCommands label="手动启动工作台" mac=".venv/bin/python web_app.py" windows={`${windowsPython} web_app.py`} />
        <ol>
          <li>如果浏览器没自动打开，在同一台电脑访问 <a href="http://127.0.0.1:17865/">http://127.0.0.1:17865/</a>。看到「MiniMax H3 视频工作台」就可以操作。</li>
          <li>点「填入示例」，或者粘贴自己的提示词。首测选 <strong>720p、5 秒</strong>，再点「生成视频」。第一次可能会构建镜像，等待时保留启动窗口。</li>
          <li>结果区出现「视频已保存」后，点「下载 MP4」。成片和日志也保存在解压目录的 <code>renders</code> 文件夹里。以后只需打开工作台，换提示词再生成。</li>
        </ol>
        <ResourceActions label="文生视频示例提示词" value="5 秒横屏。雨后森林，镜头沿小径缓慢向前。柔和晨光穿过树冠，水滴从叶尖滑落。写实摄影，无文字。" />
        <details>
          <summary>可选 · 用命令行生成或加入参考图</summary>
          <ModalCommands label="命令行生成 720p 视频" args="run generate_video.py --prompt-file sample-prompt.txt --output demo.mp4" />
          <p>命令从 <code>sample-prompt.txt</code> 读提示词，在当前目录保存 <code>demo.mp4</code>。再次生成时，用新的输出文件名。</p>
          <p>想用双参考图时，将脸部照和全身照分别命名为 <code>face.jpg</code>、<code>outfit.jpg</code>，放在同一目录，并把下方的双参考图提示词复制到 <code>sample-prompt.txt</code>。</p>
          <ModalCommands label="双参考图生成 1080p 视频" args={'run generate_video.py --prompt-file sample-prompt.txt --character "face.jpg" --wardrobe "outfit.jpg" --resolution 1080p --seconds 10 --fps 30 --output vlog.mp4'} />
          <p>想参考动作，可以加入 <code>--motion</code> 和视频路径。其他参数见 ZIP 内的 README。</p>
        </details>
        <p className="text-sm">已检查 Windows 下载包和启动路径，Windows 实机从授权到出片的流程尚待验证。</p>
        <figure>
          <img src="/model100/demo-preview.jpg" alt="1080p 居家短片的多帧预览，含低机位推近、沙发旁俯拍和比耶" width={1600} height={360} className="w-full rounded-2xl border border-slate-200" loading="lazy" />
          <figcaption className="mt-2 text-sm text-slate-600">实际生成的 10 秒 1080p 短片，使用了人物脸部与服装两张参考图。</figcaption>
        </figure>
      </section>
      <section aria-labelledby="vlog-prompts" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 id="vlog-prompts">居家 Vlog 示例提示词</h2>
        <p>建议选择 1080p、10 秒。用网页工作台时，复制纯文字版直接粘贴。已有脸部和全身参考图时，使用双参考图版，并通过命令行传入两张图。</p>
        <details className="mb-4">
          <summary>纯文字版 · 网页工作台</summary>
          <ResourceActions label="居家 Vlog 纯文字提示词" value={vlogTextPrompt} />
        </details>
        <details>
          <summary>双参考图版 · 命令行</summary>
          <ResourceActions label="居家 Vlog 双参考图提示词" value={vlogReferencePrompt} />
        </details>
      </section>
      <section>
        <h2>8. 核对实际用量</h2>
        <p>视频保存后，回到 Modal 的 <strong>Usage &amp; Billing</strong> 刷新，查看 Credits 和 Total spend。用量有时稍晚更新。也可以在终端查看本月汇总。</p>
        <ModalCommands label="查看账单汇总" args="billing summary" />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr className="border-b"><th className="p-3">视频规格</th><th className="p-3">单次计算费用</th></tr></thead>
            <tbody>
              <tr className="border-b"><td className="p-3">720p，约 5 秒</td><td className="p-3">$0.13–$0.15</td></tr>
              <tr className="border-b"><td className="p-3">1080p，10 秒</td><td className="p-3">$0.72–$0.74</td></tr>
              <tr className="border-b"><td className="p-3">1080p，15 秒</td><td className="p-3">$1.36</td></tr>
            </tbody>
          </table>
        </div>
        <p>费用来自 Modal 的逐任务计算账单，含 GPU、CPU 和内存。以 10 秒 1080p 的实测平均价估算，$30 约能生成 41 条短片，累计约 6 分 50 秒。一次 30 秒 1080p 任务遇到显存分配错误，失败前也产生了约 $0.10 用量。</p>
        <p><a href="https://modal.com/pricing">Modal 官方定价</a> · <a href="https://huggingface.co/Comfy-Org/MiniMax-H3">MiniMax H3 模型权重</a></p>
      </section>
      <section aria-labelledby="modalh100-accounts" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 id="modalh100-accounts">换 Modal 账号或工作区</h2>
        <p>本机的工作台、Python 和 FFmpeg 可以继续用。模型权重存在 Modal 工作区的 Volume 里。换到另一个工作区时，先检查它有没有准备好权重。仍在同一个工作区，并且新账号有访问权限，就可以复用原来的权重。</p>

        <h3>1. 打开脚本目录的终端，查看已授权的账号</h3>
        <p>如果工作台正在生成，等视频保存后再切换。按上面的第 2 步打开脚本目录的终端，只复制自己系统那一栏。</p>
        <ModalCommands label="查看已授权的 profiles" args="profile list" />
        <p>列表中的名称就是切换时要用的 profile 名。如果目标已经在列表里，直接跳到本节第 3 步。</p>

        <h3>2. 第一次使用新账号时，先授权</h3>
        <p>先在默认浏览器登录你准备使用的 Modal 账号。运行下面命令后，浏览器会打开授权页。确认页面显示的是目标账号和工作区，再完成授权。回到终端后，重新执行本节第 1 步，找到新增的 profile 名称。</p>
        <ModalCommands label="授权另一个 Modal 账号或工作区" args="token new --no-activate" />

        <h3>3. 切换并确认当前 profile</h3>
        <p>先把命令里的 <code>PROFILE_NAME</code> 换成列表中显示的实际名称，再粘贴到终端运行。</p>
        <ModalCommands label="切换到目标 profile" args="profile activate PROFILE_NAME" />
        <ModalCommands label="确认当前 profile" args="profile current" />
        <p>看到目标 profile 名称后再继续。切回原账号时，把 <code>PROFILE_NAME</code> 换成原来的名称，重复这一步。</p>

        <h3>4. 新工作区首次使用时准备模型权重</h3>
        <p>先给新工作区拍个账单基线：打开 Modal 后台，确认当前工作区和剩余 Credits。若这个工作区还没准备过权重，运行下面命令。看到 <code>WEIGHTS READY</code> 和 <code>App completed</code> 再继续。下载约 55.9 GB，权重保存在目标工作区的 Volume。</p>
        <ModalCommands label="在当前工作区准备权重" args="run prepare_weights.py" />

        <h3>5. 重新打开工作台并开始生成</h3>
        <p>关闭旧的工作台启动窗口。Mac 双击 <code>启动视频工作台.command</code>，Windows 双击 <code>start-windows.cmd</code>。如果之前用 <code>MODAL_PROFILE</code> 指定了旧 profile，重新启动时移除该设置或改为新 profile。出片后，到目标工作区的 <strong>Usage &amp; Billing</strong> 查看本次用量。</p>
      </section>
      <section aria-labelledby="modalh100-feedback" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 id="modalh100-feedback">报错时怎么查</h2>
        <ul>
          <li><strong>网页打不开</strong>：确认启动窗口还开着，再访问本机地址。提示端口占用时，看看是否已经打开了另一个工作台。</li>
          <li><strong>网页显示生成失败</strong>：展开「运行日志」，看最后几行。提示缺少授权就回第 5 步，缺少模型文件就回第 6 步。</li>
          <li><strong>CUDA 内存分配错误</strong>：先用 720p、5 秒跑通，再逐步提高分辨率或片长。</li>
        </ul>
        <p>还有问题，欢迎在公众号文章下面评论，或者私信我「小产品实验室」。附上你用的系统、卡住的步骤和报错截图，发之前记得遮住 Token 和账号信息。</p>
      </section>
    </InfoPage>
  );
}
