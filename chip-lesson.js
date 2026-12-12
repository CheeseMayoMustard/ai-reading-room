import {chipArt} from './chip-illustration.js?v=silicon2';

const machines = {
  gpu: {
    name:['NVIDIA GPU','英伟达 GPU'],
    part:'Tensor Core',
    note:['The GPU splits large matrices into small tiles. Many thread groups work in parallel, using Tensor Cores to multiply and add those tiles.',
      'GPU 把大矩阵切成小块，许多组线程可以同时工作，调用 Tensor Core 完成每块的乘法和累加。'],
    stack:['CUDA gives developers a way to organize threads and memory. Libraries such as cuBLAS provide tuned routines so a model developer can call a matrix multiplication without writing every instruction.',
      '开发者通过 CUDA 安排线程、管理内存。用 cuBLAS 等库就能调用已经调优的矩阵乘法，省去逐条编写芯片指令的工作。'],
    source:'https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html',
    date:'2026.12.04', stat:'2×', metric:['Output tokens per second','每秒输出的词元数'],
    title:['Can software alone improve throughput?','同一块 GPU，软件调优能带来多大变化？'],
    result:['NVIDIA tested Gemma 4 26B A4B IT on one H200 with eight concurrent requests. With NIM tuning, this setup generated about twice as many output tokens per second as the default engine.',
      '英伟达在一块 H200 上同时处理 8 个请求，运行 Gemma 4 26B A4B IT。和默认推理引擎相比，NIM 调优后每秒输出的词元总数约为原来的两倍。'],
    read:['Throughput adds up all eight responses. To learn how long one person waits, also check the time to the first token and the gap between tokens.',
      '这里把 8 个请求的输出加在一起算。想知道自己要等多久，还要看第一个词元何时出现、相邻词元之间隔多久。'],
    ref:'NVIDIA · NIM', url:'https://developer.nvidia.com/blog/how-nvidia-nim-tuning-delivers-2x-throughput-for-open-models/'
  },
  tpu: {
    name:['Google TPU','谷歌 TPU'],
    part:'MXU',
    note:['In a TPU matrix unit (MXU), neighboring cells pass numbers to each other. A number can take part in many products while traveling across the array.',
      'TPU 的矩阵单元（MXU）里，相邻的计算单元会传递数字。一个数字穿过阵列时能参与多次乘法，减少反复读取内存的次数。'],
    stack:['The XLA compiler can combine operations and plan where values are stored. On a TPU it maps matrix work onto the MXU and other operations onto units such as the vector processor.',
      'XLA 编译器会合并部分运算、安排数据存放位置。在 TPU 上，矩阵乘法由 MXU 执行，逐个处理数字的运算可以交给向量单元。'],
    source:'https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm',
    date:'2026.11.09', stat:'2×', metric:['HBM bandwidth','HBM 带宽'],
    title:['Why give an inference chip more bandwidth?','为什么推理芯片要加宽内存通路？'],
    result:['Google reports that the TPU 8i Max has twice the HBM bandwidth of the TPU 8i. During generation, the chip often needs to read the model weights and cached context over and over.',
      '据谷歌公布的规格，TPU 8i Max 的高带宽内存（HBM）带宽是 TPU 8i 的两倍。生成长回答时，芯片往往需要反复读取模型权重和已缓存的上下文。'],
    read:['Bandwidth measures how much data can move each second. A task that spends most of its time computing may see little benefit from faster transfers alone.',
      '带宽衡量每秒能搬多少数据。如果大部分时间都花在计算上，单靠加快搬运，整段回答也未必能快多少。'],
    ref:'Google Cloud · TPU 8i Max', url:'https://cloud.google.com/blog/topics/ai-infrastructure/tpu-8tx-and-tpu-8i-max?hl=en'
  },
  ascend: {
    name:['Ascend NPU','昇腾 NPU'],
    part:'Cube + Vector',
    note:['On Ascend, Cube handles matrix products. Vector can normalize attention scores. While Vector works on one block, Cube can start the next.',
      '昇腾的 Cube 单元做矩阵乘法，Vector 单元可以把注意力分数归一化。Vector 处理上一块结果时，Cube 就能开始算下一块。'],
    stack:['A kernel is a small program that runs on a chip. FlashMLA overlaps data transfers, matrix multiplication and vector work so that one unit can keep working while another finishes its part.',
      '算子在芯片上执行时，需要一段具体的程序。以 FlashMLA 为例，开发者让数据搬运、矩阵乘法和向量计算重叠进行，减少各单元相互等待的时间。'],
    source:'https://github.com/deepseek-ai/FlashMLA/blob/main/docs/20260930-ascend-prefill-deep-dive.md',
    date:'2026.11.26', stat:'98.5%', metric:['Peak utilization in prefill','预填充算子的峰值利用率'],
    title:['What reached 98.5% on Ascend 950?','昇腾 950 的 98.5% 究竟指什么？'],
    result:['DeepSeek reports up to 425 TFLOP/s for its sparse attention prefill kernel, 98.5% of the stated hardware peak. Its decoding kernel reached 372 TFLOP/s, or 86.1%.',
      'DeepSeek 公布的稀疏注意力算子在预填充时最高达到 425 TFLOP/s，相当于所用硬件理论峰值的 98.5%。逐步解码时，另一算子最高达到 372 TFLOP/s，即 86.1%。'],
    read:['These are rates for two specific computations. The time to answer also includes other layers, memory traffic and communication. A high rate here cannot tell you how fast the entire model runs.',
      'TFLOP/s 表示每秒完成多少万亿次浮点运算。这两项测试只计特定算子，整次回答还要算其他层、搬数据、做通信。单看这个百分比，无法推出整机速度。'],
    ref:'DeepSeek · FlashMLA', url:'https://github.com/deepseek-ai/FlashMLA#news'
  }
};
const phases = {
  train:[
    {label:['Input','读入'],flow:'read',head:['Where do the answers come from?','训练用的答案从哪来？'],
      copy:['Start with “The sky is blue.” Hide everything after “is”. The next word in the original sentence gives us a target. Try moving the cut below.',
        '拿“天空很蓝。”做训练材料。读到“很”时，先遮住后文，再用原文里的“蓝”核对预测。点下面的词，试试换个位置。'],
      hw:['The chip reads token IDs and looks up a row of numbers for each one. These vectors represent the input words.',
        '芯片读取词元编号，按编号从内存的表里取出一行数字。这行数字就是模型用来表示词元的向量。'],
      detail:['A token is a piece of text. Here we use whole words and punctuation. In causal attention, each position can see only itself and earlier positions. Many positions can therefore be trained together without revealing their targets.',
        '词元是模型处理的一小段文字。图里把词和标点当作词元。训练时用“因果掩码”限制每个位置只能读取自己和前文，多个位置就能一起训练，又看不到各自的答案。']},
    {label:['Predict','预测'],flow:'compute',head:['How confident is the model?','模型给“蓝”多大概率？'],
      copy:['After “The sky is”, the model scores each candidate. A function called softmax turns scores into probabilities. Try changing the probability of “blue”.',
        '回到“天空很”，模型给每个候选词打分，再用 softmax 函数把分数换成概率。拖动滑块，看看“蓝”的概率升高时，其他词的概率怎样变。'],
      hw:['The chip multiplies rows of input numbers by tables of learned numbers called weights. These products help determine the scores.',
        '芯片把输入向量排成矩阵，再乘以模型学到的权重矩阵。经过多层这样的计算，模型得到候选词的分数。'],
      formula:'Y = XW　 ·　 pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)',
      detail:['In one linear layer, X holds the inputs and W holds the weights. At the output, z is a list of scores. We show just three candidates, keeping the last two in a 3 to 1 ratio.',
        '在一层线性变换里，X 是输入，W 是权重。最后一层给出分数 z。这里只列三个候选词，后两项的概率之比固定为 3 比 1。']},
    {label:['Gradient','反传'],flow:'back',head:['What if “blue” gets a low score?','为什么越没把握，损失越大？'],
      copy:['The training text says “blue”. The lower its probability, the higher the penalty, called loss. Move the slider and watch the point on the curve.',
        '原文写的是“蓝”。模型给“蓝”的概率越低，这次预测受到的惩罚越大。这个惩罚叫损失。拖动滑块，看看曲线上的点怎样移动。'],
      hw:['The chip works backward through the layers, calculating how each parameter affects the loss. These derivatives are the gradients.',
        '芯片从输出层往回算，求出每个参数变一点会让损失变化多少。这些导数组成了梯度。'],
      formula:'L = −ln p　 ·　 ∂L/∂z = p − 1',
      detail:['Here z is the score of the correct word before softmax. A negative derivative means raising that score slightly reduces loss. For a linear layer Y = XW with upstream gradient G, the gradients are XᵀG for W and GWᵀ for X.',
        'z 是正确词在 softmax 之前的分数。导数为负，表示稍微提高这个分数能减小损失。在线性层 Y = XW 中，若传回的梯度是 G，权重梯度为 XᵀG，输入梯度为 GWᵀ。']},
    {label:['Update','更新'],flow:'write',head:['What changes after one update?','训练一次，模型改了什么？'],
      copy:['Adjust a single parameter that adds to the score of “blue”. The learning rate controls how far it moves. Set it to zero to see what stays the same.',
        '只调整一个参数，叫作“蓝”的偏置。它直接加到“蓝”的分数上。学习率决定这一步改多少，试试把它调到零。'],
      hw:['The optimizer uses gradients to update parameters and writes them back to memory. The next training batch uses those updated values.',
        '优化器根据梯度调整参数，芯片把新值写回内存。下一批训练数据会用到更新后的参数。'],
      formula:'b′ = b − η(p − 1)',
      detail:['For this single example, stochastic gradient descent changes only bias b. The starting value is 0.50. All other scores stay fixed, so the new probability is p·exp(Δb) / (1 − p + p·exp(Δb)). Real training combines many examples and adjusts many parameters.',
        '这里用随机梯度下降，只改一个偏置 b，初值为 0.50。其他分数不变，新概率为 p·exp(Δb) / (1 − p + p·exp(Δb))。真实训练会汇总许多样本的梯度，同时更新大量参数。']}
  ],
  infer:[
    {label:['Prefill','预填充'],flow:'cache',head:['How does the chip read a prompt?','芯片怎样读完提示词？'],
      copy:['Give the model “The sky is”. It processes the prompt together and predicts what could come next. It also saves two vectors for each position at each attention layer.',
        '这次只给模型“天空很”。模型一次处理整段输入，算出下一个词的概率。每层注意力还会为各位置保存两组向量。'],
      hw:['The chip stores keys (K) and values (V) in memory. This working data belongs to the current sequence. The learned weights stay fixed.',
        '芯片把键（K）和值（V）写入内存，合起来就是这段文字的 KV 缓存。模型学到的权重保持不变。'],
      detail:['A key helps the next token find relevant earlier positions. A value carries the information it can draw from that position. Keeping both saves the work of rebuilding them on every step.',
        '键帮助后来的词判断前面哪些位置更相关，值提供这些位置可供提取的信息。把两者存下来，就不用每生成一个词都从头计算。']},
    {label:['Choose','选词'],flow:'compute',head:['Must it choose “blue”?','一定会选中“蓝”吗？'],
      copy:['Compare choosing the most likely word with drawing a random word according to its probability. Try several draws. No training takes place.',
        '可以直接选概率最高的词，也可以按概率随机抽取一个词。试着多抽几次。即使结果不同，模型也没有在这一步重新训练。'],
      hw:['The output layer computes scores. A selection rule turns them into one token ID. That ID becomes the next input.',
        '输出层算出各候选词的分数。程序按选词规则确定一个词元编号，再把它作为下一步的输入。'],
      detail:['The three probabilities here are illustrative and independent of the training exercise. With random sampling, a 60% probability does not guarantee six appearances in ten draws.',
        '这里另用一组固定的示例概率，与前面的训练实验相互独立。随机抽取时，60% 的概率不保证每十次恰好抽中六次。']},
    {label:['Decode','解码'],flow:'cache',head:['Why keep the earlier words in memory?','为什么要保留前文的缓存？'],
      copy:['The chip now processes the chosen word. It reuses earlier keys and values, adds one more position and predicts again. In this example the next token is a period.',
        '芯片现在处理刚选出的词，复用前面的键和值，再为新词加一列缓存，接着预测。假设下一次选中的是句号。'],
      hw:['Only the new token needs new keys and values. Reading a growing cache can take a large share of generation time, especially for long sequences.',
        '只有新词需要计算新的键和值。随着上下文变长，读取已有缓存可能占用相当一部分生成时间。'],
      formula:'Attention(Q, K, V) = softmax(QKᵀ / √d) V',
      detail:['The new query Q scores the available keys K. The resulting weights mix their values V. The key dimension d sets the scale. The period enters the cache only if another forward pass processes it.',
        '新词的查询向量 Q 与各个键 K 计算相关性，归一化后按权重汇总值 V。d 是键向量的维度。只有继续处理句号时，句号对应的键和值才会进入缓存。']}
  ]
};

export function chipURL(mode='train',chip='gpu',step=0){
  return '?view=explore&case=chips&mode='+mode+'&chip='+chip+'&step='+(step+1);
}
const link = (url,label) => `<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
const pct = x => Number((100*x).toFixed(2))+'%';
const button = (action,v,label,on,extra='') =>
  `<button type="button" data-chip-action="${action}" data-value="${v}" ${on===null?'':'aria-pressed="'+on+'"'} ${extra}>${label}</button>`;
const arrow = (back=false) => `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10H18M11 3l7 7-7 7" transform="${back?'rotate(180 10 10)':''}" stroke="currentColor" fill="none" stroke-width="1.8"/></svg>`;
const external = {
  train:['https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html','PyTorch'],
  infer:['https://huggingface.co/docs/transformers/en/cache_explanation','Hugging Face']
};

export function mountChips(t){
  let mode='train',chip='gpu',step=0,cut=0,paused=false;
  let p=.6,rate=.1,chosen=0,draws=0,context=3,batch=1,precision=2,share=20;
  const words = () => t(['The','sky','is','blue','.'],['天空','很','蓝','。']);
  const candidates = () => t(['blue','gray','clear'],['蓝','灰','晴朗']);
  const read = pair => t(...pair);
  function readURL(){
    const q=new URLSearchParams(location.search);
    mode=q.get('mode')==='infer'?'infer':'train';
    chip=Object.hasOwn(machines,q.get('chip'))?q.get('chip'):'gpu';
    const n=Number(q.get('step'));
    step=Number.isInteger(n)&&n>=1&&n<=phases[mode].length?n-1:0;
  }
  function slider(key,label,value,min,max,inc,display){
    return `<label class="cl-slider"><span>${label}</span><output data-number>${display}</output>
      <input type="range" data-adjust="${key}" min="${min}" max="${max}" step="${inc}" value="${value}" aria-label="${label}" aria-valuetext="${display}"></label>`;
  }
  function bars(prob){
    return `<div class="cl-bars">${[prob,(1-prob)*.75,(1-prob)*.25].map((v,i)=>
      `<div class="${(mode==='train'?0:chosen)===i?'is-marked':''}"><span>${candidates()[i]}</span><i><b style="width:${pct(v)}"></b></i><strong>${pct(v)}</strong></div>`).join('')}</div>`;
  }
  function lossChart(){
    const x=v=>36+v*295,y=v=>104+Math.log(v)*31;
    const curve=Array.from({length:97},(_,i)=>`${i?'L':'M'}${x((4+i)/100).toFixed(2)} ${y((4+i)/100).toFixed(2)}`).join(' ');
    const l=(-Math.log(p)).toFixed(3);
    return `<svg class="cl-loss" viewBox="0 0 355 135" role="img" aria-label="${t('Loss','损失')} ${l} · p = ${pct(p)}">
      ${[0,1,2,3].map(i=>`<path d="M36 ${104-i*31}h295" stroke="var(--line)"/><text x="17" y="${109-i*31}">${i}</text>`).join('')}
      ${[0,.25,.5,.75,1].map(v=>`<text x="${x(v)}" y="124" text-anchor="middle">${pct(v)}</text>`).join('')}
      <path d="${curve}" stroke="currentColor" stroke-width="2.25" fill="none"/>
      <path d="M36 ${y(p)}H${x(p)}V104" stroke="var(--green)" stroke-dasharray="3 3" fill="none"/>
      <circle cx="${x(p)}" cy="${y(p)}" r="5" fill="var(--green)"/>
      <text x="327" y="22" text-anchor="end" font-weight="700">${t('Loss','损失')} = −ln p = ${l}</text>
      <text x="327" y="42" text-anchor="end">${t('Gradient','梯度')} = ${(p-1).toFixed(2)}</text>
    </svg>`;
  }
  function updateResult(){
    const delta=rate*(1-p);
    const newP=p*Math.exp(delta)/(1-p+p*Math.exp(delta));
    return `<dl class="cl-change"><div><dt>${t('Bias','偏置')}</dt><dd>0.50 ${arrow()} <b>${(.5+delta).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4})}</b></dd></div>
      <div><dt>${t('Probability of “blue”','“蓝”的概率')}</dt><dd>${pct(p)} ${arrow()} <b>${pct(newP)}</b></dd></div></dl>`;
  }
  function exercise(){
    const list=words(),end=list.length-3;
    if(mode==='infer'){
      if(step===1) return `${bars(.6)}<div class="cl-draw">${button('choose','max',t('Most likely','选最高分'),null)}${button('choose','draw',t('Sample','随机抽取'),null)}
        <output role="status">${draws?t('Draw '+draws+' · ','第 '+draws+' 次 · '):''}${candidates()[chosen]}</output></div>`;
      const prompt=list.slice(0,end+1);
      if(step===2)prompt.push(candidates()[chosen]);
      return `<div class="cl-cache" style="--cols:${prompt.length}"><span></span>${prompt.map(w=>`<strong>${w}</strong>`).join('')}
        ${['K','V'].map(k=>`<span>${k}</span>`+prompt.map((_,i)=>`<i class="${step===2&&i===prompt.length-1?'is-new':''}">${k}<sub>${i+1}</sub></i>`).join('')).join('')}</div>
        <div class="cl-output">${step===2?t('Orange marks the new cache entries.','橙色标出了新加入的键和值。'):t('Each column belongs to one token.','每一列对应一个词元。')}</div>`;
    }
    if(step===0){
      const pos=Math.max(0,end-cut);
      return `<div class="cl-tokens" role="group" aria-label="${t('Last visible token','选择读到哪个词')}">${list.slice(0,-1).map((w,i)=>
        button('cut',end-i,w,i===pos,`class="${i<=pos?'cl-seen':'cl-covered'}"`)).join('')}<span>${list.at(-1)}</span></div>
        <div class="cl-target" role="status">${t('Read','读到')} <b>${list.slice(0,pos+1).join(t(' ',''))}</b>${arrow()}${t('Target','下一个词元')} <strong>${list[pos+1]}</strong></div>`;
    }
    if(step===3) return `<div data-chart>${updateResult()}</div>${slider('rate',t('Learning rate η','学习率 η'),Math.round(rate*100),0,100,1,rate.toFixed(2))}`;
    return `<div data-chart>${step===1?bars(p):lossChart()}</div>${slider('p',t('Probability of “blue”','“蓝”的概率'),Math.round(p*100),5,95,1,pct(p))}`;
  }
  // Full attention, unshared KV, same length for every sequence.
  function cacheSize(){
    const tokens=1024*(2**context), gib=tokens*batch*2*32*8*128*precision/2**30;
    return `<div class="cl-total"><strong>${Number(gib.toFixed(3))} <span>GiB</span></strong><span>${t('KV cache only','仅 KV 缓存')}</span></div>
      <div class="cl-ruler"><i style="width:${Math.min(gib/16,1)*100}%"></i></div>
      <p>${t('Share of a 16 GiB reference capacity','相当于 16 GiB 容量的')} <b>${pct(gib/16)}</b>${gib>16?t(' · exceeds capacity',' · 超出容量'):''}</p>`;
  }
  function calculator(){
    return `<section class="cl-calculator"><div>
      <div class="cl-kicker">${t('Memory experiment','动手算一算')}</div>
      <h2>${t('How much memory does a long chat need?','一段长对话要占多少内存？')}</h2>
      <p>${t('Try doubling the number of tokens. Each new position needs its own keys and values in every attention layer.','把上下文长度翻一倍，看看数字怎么变。这里每多一个词元，每层注意力都要多存一份键和值。')}</p>
      <details><summary>${t('See the calculation','查看计算方法')}</summary>
      <p>${t('Our example uses 32 layers, 8 key/value heads per layer and 128 numbers per head. Each position stores a key and a value. At two bytes per number, that is 128 KiB per token per sequence.','假设有 32 层，每层有 8 个键值头，每个头的键和值各有 128 个数字。每个数字占 2 字节时，每条对话的每个词元占 128 KiB。')}</p>
      <code>${t('Bytes','字节数')} = 2 × 32 × 8 × 128 × ${t('bytes per number × tokens × chats','每个数字的字节数 × 词元数 × 对话数')}</code>
      <p>${t('1 GiB = 2³⁰ bytes. This example keeps full history with no sharing. Model weights, temporary buffers and metadata are excluded. Other attention designs can use different amounts of memory.','1 GiB 等于 2³⁰ 字节。示例保留全部历史，各对话独立存储，未计模型权重、临时缓冲区和管理开销。不同注意力结构的用量可能不同。')} ${link(...external.infer)}</p></details>
    </div><div class="cl-console">
      <div data-capacity aria-live="polite">${cacheSize()}</div>
      ${slider('context',t('Tokens per chat','每条对话的词元数'),context,0,7,1,(1024*2**context).toLocaleString('en-US'))}
      <div class="cl-selects"><label>${t('Chats','同时处理的对话')}<select data-adjust="batch">${[1,2,4,8].map(n=>`<option ${n===batch?'selected':''}>${n}</option>`).join('')}</select></label>
      <label>${t('Cache precision','缓存精度')}<select data-adjust="precision">${[2,1].map(n=>`<option value="${n}" ${n===precision?'selected':''}>${n===2?'BF16':'FP8'} · ${n} ${t(n===2?'bytes':'byte','字节')}</option>`).join('')}</select></label></div>
    </div></section>`;
  }
  function latency(){
    const rest=100-share,after=rest+share/2;
    return `<div class="cl-times"><div>${t('Before','优化前')}<i><b style="width:${share}%"></b><span style="width:${rest}%"></span></i><b>100 ms</b></div>
      <div>${t('After','优化后')}<i><b style="width:${share/2}%"></b><span style="width:${rest}%"></span></i><b>${after} ms</b></div></div>
      <p>${t('The total drops by ','总耗时减少 ')}<b>${share/2}%</b>${t('. Overall speedup is ','，整体速度变为原来的 ')}<b>${(100/after).toFixed(2)}${t('×',' 倍')}</b>${t('.','。')}</p>`;
  }
  function fieldNote(){
    const m=machines[chip];
    return `<section class="cl-news">
      <div><div class="cl-kicker">${t('Research note','读懂新进展')}<time>${m.date}</time></div>
        <h2>${read(m.title)}</h2><p>${read(m.result)}</p>
        <p>${read(m.read)}</p>${link(m.url,m.ref)}
        <details class="cl-speed"><summary>${t('If one operation runs twice as fast, how much time do we save?','一个算子快一倍，整次回答能省多少时间？')}</summary>
          <p>${t('Start with 100 ms. Halve the time for one operation in blue. The other work in gray takes the same time, with no overlap. These numbers are hypothetical.',
          '假设一次回答要 100 毫秒。蓝色算子的耗时减半，灰色部分的耗时不变，各步骤依次完成。这里的假设数字与上面的测试无关。')}</p>
          <div class="cl-demo"><div data-latency aria-live="polite">${latency()}</div>
          ${slider('share',t('Original share of time','算子原先占总耗时的比例'),share,0,100,2,share+'%')}</div>
        </details></div>
      <div class="cl-metric"><strong>${m.stat}</strong><span>${read(m.metric)}</span>
        <div role="group" aria-label="${t('Compare reports','切换报道')}">${Object.keys(machines).map(k=>button('news',k,read(machines[k].name),k===chip)).join('')}</div>
      </div></section>`;
  }
  function pauseIcon(){
    return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="${paused?'M4 2L14 8 4 14Z':'M3 2h3v12H3zM10 2h3v12h-3z'}"/></svg>`;
  }
  function board(){
    const phase=phases[mode][step],m=machines[chip];
    const action=mode==='train'
      ? t(['Read input vectors','Compute scores','Propagate gradients','Write updated parameters'],['读取输入向量','计算候选词分数','反向传播梯度','写回新参数'])
      : t(['Store prompt keys and values','Compute next-token scores','Extend the cache'],['写入提示词的键和值','计算下一个词的分数','追加新词的键和值']);
    return `<section class="cl-board ${paused?'cl-stop':''}" aria-label="${t('Chip diagram','芯片示意图')}">
      <div class="cl-switch" role="group" aria-label="${t('Chip architecture','芯片架构')}">
        ${Object.entries(machines).map(([id,h])=>button('chip',id,read(h.name),id===chip)).join('')}</div>
      <figure>${chipArt(t,chip,phase.flow)}
        <figcaption><span class="cl-motion">${action[step]}</span>
        <button type="button" data-chip-action="pause" aria-label="${paused?t('Play animation','播放动画'):t('Pause animation','暂停动画')}">${pauseIcon()}</button></figcaption>
      </figure>
      <div class="cl-hardware"><b>${read(m.name)}</b><span>${read(phase.hw)}</span>
      <details><summary>${t('How '+m.part+' works',m.part+' 怎样计算？')}</summary>
        <p>${read(m.note)}</p><p>${read(m.stack)}</p>${link(m.source,t('Technical reference','技术资料'))}</details></div>
    </section>`;
  }
  function lesson(){
    const parts=phases[mode],current=parts[step],last=step===parts.length-1;
    return `<section class="cl-main"><div class="cl-steps" role="group" aria-label="${t('Choose a step','选择步骤')}">
      ${parts.map((s,i)=>button('step',i,`<span>0${i+1}</span> ${read(s.label)}`,i===step)).join('')}</div>
      <div class="cl-teach">
        <h2 tabindex="-1">${read(current.head)}</h2><p>${read(current.copy)}</p>
        <div class="cl-demo">${exercise()}</div>
        <details class="cl-math"><summary>${current.formula?t('Show the math','查看公式与解释'):t('Look closer','进一步理解')}</summary>
        ${current.formula?`<code>${current.formula}</code>`:''}<p>${read(current.detail)}</p>${link(...external[mode])}</details>
      </div>
      <div class="cl-controls">${button('prev',step-1,arrow(true)+t('Back','上一步'),null,step===0?'disabled':'')}
        ${button('next',step+1,(last?(mode==='train'?t('Try inference','对照推理'):t('Try pretraining','对照预训练')):t('Next','下一步'))+arrow(),null)}
      </div></section>`;
  }
  function content(){
    return `<article class="cl-lab">
      <div class="cl-top"><a href="?view=explore">${arrow(true)} ${t('Course overview','课程概览')}</a><i></i>${t('AI hardware','AI 硬件')}</div>
      <div class="cl-title"><h1 tabindex="-1">${t('Inside an AI chip','AI 芯片如何处理一句话？')}</h1>
      <div class="cl-modes" role="group" aria-label="${t('Operation','运行方式')}">
        ${button('mode','train',t('Pretraining','预训练'),mode==='train')}${button('mode','infer',t('Inference','推理'),mode==='infer')}</div></div>
      <div class="cl-grid">${board()}${lesson()}</div>
      <div class="cl-aside">${t('Pretraining adjusts parameters. Inference keeps them fixed and updates the cache. These are simplified diagrams and teaching examples.','预训练根据预测误差调整参数。推理时参数保持不变，缓存随上下文增长。图中结构、词元和数值均为简化示例。')}</div>
      ${fieldNote()}${calculator()}
      <footer><a href="?view=explore">${arrow(true)} ${t('All lessons','返回课程概览')}</a>
      <a href="?view=library#transformer">${t('Read the Transformer paper','阅读 Transformer 原论文')} ${arrow()}</a></footer>
    </article>`;
  }
  function input(el,root){
    const key=el.dataset.adjust;
    if(!key)return;
    const value=Number(el.value);
    let display;
    if(key==='rate'){rate=value/100;display=rate.toFixed(2)}
    if(key==='p'){p=value/100;display=pct(p)}
    if(key==='context'){context=value;display=(1024*2**context).toLocaleString('en-US')}
    if(key==='share'){share=value;display=value+'%'}
    if(key==='batch')batch=value;
    if(key==='precision')precision=value;
    if(display){
      el.closest('label').querySelector('output').textContent=display;
      el.setAttribute('aria-valuetext',display);
    }
    if(key==='rate'||key==='p'){
      root.querySelector('[data-chart]').innerHTML=step===1?bars(p):step===2?lossChart():updateResult();
    }else if(key==='share')root.querySelector('[data-latency]').innerHTML=latency();
    else root.querySelector('[data-capacity]').innerHTML=cacheSize();
  }
  function handle(el,root){
    const {chipAction:a,value:v}=el.dataset;
    if(!a)return;
    if(a==='pause'){
      paused=!paused;
      root.querySelector('.cl-board').classList.toggle('cl-stop',paused);
      el.setAttribute('aria-label',paused?t('Play animation','播放动画'):t('Pause animation','暂停动画'));
      el.innerHTML=pauseIcon();
      return;
    }
    const selector=`[data-chip-action="${a}"][data-value="${v}"]`;
    if(a==='cut'||a==='choose'){
      if(a==='cut')cut=+v;
      else if(v==='max'){chosen=0;draws=0}
      else {const x=Math.random();chosen=x<.6?0:x<.9?1:2;draws++}
      const demo=root.querySelector('.cl-demo');
      demo.innerHTML=exercise();
      demo.querySelector(selector).focus({preventScroll:true});
      return;
    }
    if(a==='chip'||a==='news')chip=v;
    if(a==='mode'&&v!==mode){mode=v;step=0}
    if(a==='prev'||a==='next'||a==='step'){
      step=+v;
      if(step>=phases[mode].length){mode=mode==='train'?'infer':'train';step=0}
    }
    history.replaceState(null,'',chipURL(mode,chip,step));
    const hardwareOpen=root.querySelector('.cl-hardware details').open;
    const priorY=el.getBoundingClientRect().top;
    const grid=root.querySelector('.cl-grid');
    if(a==='news'||a==='chip'){
      const speedOpen=root.querySelector('.cl-speed').open;
      grid.querySelector('.cl-board').outerHTML=board();
      root.querySelector('.cl-news').outerHTML=fieldNote();
      root.querySelector('.cl-speed').open=speedOpen;
    }else{
      grid.innerHTML=board()+lesson();
      root.querySelectorAll('[data-chip-action="mode"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===mode));
    }
    root.querySelector('.cl-hardware details').open=hardwareOpen;
    const advance=a==='next'||a==='prev';
    const focus=root.querySelector(advance?'.cl-main h2':selector);
    focus?.focus({preventScroll:true});
    if(a==='news')root.parentElement.scrollTop+=focus.getBoundingClientRect().top-priorY;
    if(advance||a==='step'){
      const main=root.querySelector('.cl-main');
      if(main.getBoundingClientRect().top<root.parentElement.getBoundingClientRect().top)main.scrollIntoView({block:'start'});
    }
  }
  return {content,readURL,handle,input};
}
