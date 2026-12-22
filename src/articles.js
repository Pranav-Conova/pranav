// Articles shown at /insights/<slug>. Plain data (no JSX) so the prerender script can read it too.
//
// Each article: slug, title (the page <h1>), seoTitle (the <title>), description (meta + cards),
// date / updated (YYYY-MM-DD), tags, answer (the short answer shown first: what search and AI
// tools quote), body (blocks, see below), faq ([question, answer] pairs), repo (optional GitHub repo).
//
// Body blocks:
//   ['h2', 'Question-style heading']      ['p', 'Paragraph. `code` and **bold** work inline.']
//   ['ul', ['item', 'item']]              ['ol', ['step', 'step']]
//   ['code', 'source', 'python']          ['table', ['Head', 'Head'], [['cell', 'cell'], ...]]
//   ['note', 'Highlighted aside']

export const ARTICLES = [
  {
    slug: 'kubernetes-pod-own-kernel-research',
    bg: '#6130eb', glyph: '🛡️',
    imageAlt: 'Illustration: one pod on the shared host kernel next to pods that each have their own kernel',
    title: 'Giving a Kubernetes pod its own kernel: what the research says',
    seoTitle: 'Kubernetes Pod Kernel Isolation: the Research | Pranav T',
    description: 'What published studies of gVisor, Kata Containers and Firecracker found about isolation and overhead, and how to use a sandboxed runtime in Kubernetes.',
    date: '2026-12-23', updated: '2026-12-23',
    tags: ['Kubernetes', 'Linux', 'Containers', 'Research', 'Security'],
    answer: 'You can give a pod a separate kernel layer with Kata Containers (a lightweight virtual machine with its own Linux kernel) or gVisor (a user-space kernel). Published studies find that this has a real cost, mostly in system calls, files and networking, that depends heavily on the workload. One study also found that a sandbox does not necessarily run less host kernel code, so “more layers” is not automatically “less exposed kernel”.',
    body: [
      ['p', 'Ordinary pods [share the node’s kernel](/insights/do-kubernetes-pods-have-their-own-kernel). Here is what researchers measured when that kernel is put behind another layer.'],

      ['h2', 'What does gVisor cost?'],
      ['p', '[The True Cost of Containing](https://www.usenix.org/conference/hotcloud19/presentation/young) (Young and others, University of Wisconsin-Madison, HotCloud 2019) compared gVisor with runc, the usual container runtime:'],
      ['table', ['Operation', 'Result for gVisor'], [
        ['Simple system call', 'At least 2.8 times slower than native (runc: 32% slower)'],
        ['Opening and closing a file on an external tmpfs', '216 times slower than runc'],
        ['The same on gVisor’s internal tmpfs', '12 times slower than runc'],
        ['Python module imports, external tmpfs', 'Usually 2 to 4 times slower than runc'],
        ['1 GB download, KVM mode', 'About 34% of the throughput of the alternatives'],
      ]],
      ['note', 'These numbers describe gVisor as it was in 2019. It has changed a lot since, including its file system layer and the way it intercepts system calls. Use them to see where overhead appears, not how big it is today.'],

      ['h2', 'Does a sandbox use less of the host kernel?'],
      ['p', 'Not necessarily. [Blending Containers and Virtual Machines](https://pages.cs.wisc.edu/~swift/papers/vee20-isolation.pdf) (Anjali, Caraza-Harter and Swift, VEE 2020) traced which lines of Linux ran under each platform for the same microbenchmarks:'],
      ['table', ['Platform', 'Share of kernel lines executed'], [
        ['Native Linux', '7.83%'],
        ['Firecracker microVM', '9.59%'],
        ['Linux containers (LXC)', '11.23%'],
        ['gVisor', '11.31%'],
      ]],
      ['p', 'gVisor moves much of the work into its own kernel, yet still ran about as much host code as plain containers. Lines executed is not the same as risk, and the authors say the security meaning needs study with richer workloads. They tested Firecracker, not Kata Containers, although Kata can use Firecracker as its hypervisor.'],

      ['h2', 'Kata Containers or gVisor?'],
      ['p', 'A 2022 study in Cluster Computing, [Performance and isolation analysis of RunC, gVisor and Kata Containers runtimes](https://www.researchgate.net/publication/358043994_Performance_and_isolation_analysis_of_RunC_gVisor_and_Kata_Containers_runtimes), reports that runc and Kata had less overhead, while gVisor lost much more on I/O and system calls but isolated best. A [Kubernetes comparison on IEEE Xplore](https://ieeexplore.ieee.org/document/9285946/) found that gVisor deployed containers up to 2 times faster than Kata, while Kata ran them up to 1.6 times faster than gVisor, and runc beat both by up to 5 times.'],
      ['p', 'So measure your own workload. Code that mostly computes will behave very differently from code that opens thousands of files.'],

      ['h2', 'How do you use one in Kubernetes?'],
      ['p', 'Install the runtime on the node, create a RuntimeClass and name it in the pod. For gVisor:'],
      ['code', 'apiVersion: node.k8s.io/v1\nkind: RuntimeClass\nmetadata:\n  name: gvisor\nhandler: runsc\n---\napiVersion: v1\nkind: Pod\nmetadata:\n  name: sandboxed\nspec:\n  runtimeClassName: gvisor\n  containers:\n    - name: app\n      image: nginx', 'yaml'],
      ['p', 'The node needs `runsc` and its containerd handler first. Kata Containers has a Helm chart, `kata-deploy`, that installs the runtime and creates its RuntimeClasses. Kata needs hardware virtualisation, so cloud VMs need nested virtualisation.'],
      ['code', 'helm install kata-deploy oci://ghcr.io/kata-containers/kata-deploy-charts/kata-deploy \\\n  --namespace kata-system --create-namespace', 'bash'],
      ['p', 'Check the result with `kubectl exec <pod> -- dmesg` for gVisor, which mentions gVisor, or `uname -r` for Kata, which normally differs from the node’s kernel.'],
    ],
    faq: [
      ['Is gVisor a virtual machine?', 'No. It is a user-space kernel that handles the application’s system calls. It does not boot a guest Linux kernel.'],
      ['Is a sandboxed runtime always slower?', 'Expect some overhead, but its size depends on the workload. The studies above found it mainly around system calls, files, memory allocation and networking.'],
      ['Should every pod use one?', 'Usually not. Use it for untrusted or multi-tenant code and keep the default runtime for services you trust.'],
    ],
  },

  {
    slug: 'research-behind-copying-a-video-edit',
    bg: '#ed4025', glyph: '✂️',
    imageAlt: 'Illustration: the cuts of one video copied onto a new set of clips, lined up with the beats of a song',
    title: 'The research behind copying a video edit: cuts, beats and transitions',
    seoTitle: 'Research Behind Copying a Video Edit | Pranav T',
    description: 'The papers on beat tracking, shot detection and transition choice that matter if you want to turn a Reel or TikTok edit into a template for your own clips.',
    date: '2026-12-23', updated: '2026-12-23',
    tags: ['Video', 'Computer vision', 'Audio', 'Research'],
    repo: 'video-reverse-engineer',
    answer: 'Copying an edit means solving three problems: finding the beats in the music, finding where each shot changes, and describing or choosing the transitions. My tool editast finds beats with the dynamic programming method Daniel Ellis published in 2007, and finds shots with classical image comparison rather than a neural network. Newer research uses deep learning for shot detection and transition choice.',
    body: [
      ['h2', 'How does a computer find the beat?'],
      ['p', '[Beat Tracking by Dynamic Programming](https://hajim.rochester.edu/ece/sites/zduan/teaching/ece472/reading/Ellis_2007.pdf) (Ellis, Journal of New Music Research, 2007) asks for beat times that do two things at once: fall where the audio has a strong onset, and stay evenly spaced at an estimated tempo. Dynamic programming finds the best sequence for that score without trying every combination.'],
      ['p', 'The paper is open about the limits. It assumes one steady tempo, can lock onto off-beats or the wrong metrical level, and keeps placing beats through silence.'],
      ['p', '[editast](/insights/video-reverse-engineer-viral-edit-to-code) uses this method and adds checks around it: it weights low frequencies so kicks count for more than hi-hats, compares half and double tempo, trims beats in silent stretches at the start and end, and snaps each beat to a nearby onset.'],

      ['h2', 'How do you find where one shot ends?'],
      ['p', 'Comparing neighbouring frames works for hard cuts, but flashes, zooms and dissolves fool a naive version. editast compares small normalised thumbnails and compensates for motion before deciding.'],
      ['p', 'The learned alternative is [TransNet V2](https://arxiv.org/abs/2008.04838) (Souček and Lokoč, 2020), a neural network for shot transition detection. [AutoShot](https://arxiv.org/abs/2304.06116) (Zhu and others, CVPR workshops 2023) argues that short videos are a different problem, releases a dataset of 853 of them, and reports an F1 score 4.2% higher than TransNet V2 on it.'],
      ['p', 'The editast repository has no benchmark against either, so its accuracy figures cannot be compared with theirs.'],

      ['h2', 'Can software choose the transitions?'],
      ['p', '[AutoTransition](https://arxiv.org/abs/2207.13479) (Shen and others, ECCV 2022) recommends a transition for each pair of shots from the footage and the audio, learning from publicly available video templates. editast does something narrower: it detects the transitions an editor already chose, so you can reuse them.'],

      ['h2', 'How do you try it on your own clips?'],
      ['code', 'pip install "editast[ocr,fetch]"\neditast analyze viral.mp4\neditast render out/viral/viral.edit.json \\\n  --clips my_footage/ --music my_song.mp3 --fit -o mine.mp4', 'bash'],
      ['p', '`--fit` moves the cuts onto your song’s beats and lines up the drops. Check the result by ear, and use only footage and music you are allowed to use.'],
    ],
    faq: [
      ['Which beat tracking algorithm does editast use?', 'The dynamic programming method from Ellis (2007), with extra checks for tempo level and timing.'],
      ['Does editast use deep learning to find cuts?', 'No. It compares normalised thumbnails with motion compensation, and runs on a CPU.'],
      ['Can I copy a video edit legally?', 'This is not legal advice. Reusing the timing of an edit is different from reusing someone’s footage or music, so use your own clips and licensed audio, and check the rules that apply to you.'],
    ],
  },

  {
    slug: 'ai-agents-vs-ai-automation-for-business',
    bg: '#d3ff43', glyph: '🤖',
    imageAlt: 'Illustration: a fixed automation pipeline of three steps next to an AI agent choosing between tools, and a question asking which one a business needs',
    title: 'AI agents vs AI automation: which one does your business actually need?',
    seoTitle: 'AI Agents vs AI Automation: Which to Choose? | Pranav T',
    description: 'AI automation follows fixed steps; an AI agent decides its next step. How to choose between them, where each fails, and real examples for small businesses.',
    date: '2026-12-09', updated: '2026-12-09',
    tags: ['AI agents', 'AI automation', 'n8n', 'LLMs', 'For business'],
    answer: 'AI automation runs the same steps every time, with an AI model doing one job inside them, such as reading an invoice or sorting an email. An AI agent is given a goal and a set of tools, and decides its own next step until the goal is met. Choose AI automation when the process is the same every time; it is cheaper, faster and easier to test. Choose an AI agent only when each case needs different steps. Most businesses should start with automation and add an agent for the parts that need judgement.',
    body: [
      ['h2', 'What is AI automation?'],
      ['p', 'AI automation is a workflow with fixed steps where one or more steps use an AI model. The order never changes: a trigger fires, data moves through the same steps, and the result lands in the same place.'],
      ['p', 'A typical example: a supplier emails a PDF invoice, an AI model reads the amount, date and VAT number, the workflow checks them against the purchase order, and the result goes into your accounting software. The AI only reads the PDF. Everything else is ordinary, predictable logic.'],
      ['p', 'Tools like **n8n**, Make and Zapier, or a few hundred lines of Python, are how most AI automation is built.'],

      ['h2', 'What is an AI agent?'],
      ['p', 'An AI agent is a language model that is given a goal and a set of tools, and decides for itself which tool to use next. It looks at the result, decides again, and repeats until the job is done or it asks a person for help.'],
      ['p', 'Ask a support agent “where is my order and can I change the address?” and it might look up the order, see it has not shipped, check the address-change policy, update the order and reply. A different question would take a different path. That freedom is what makes it an agent, and also what makes it harder to build safely.'],

      ['h2', 'AI agents vs AI automation: what is the difference?'],
      ['table', ['', 'AI automation', 'AI agent'], [
        ['Who decides the steps', 'You, in advance', 'The model, at run time'],
        ['Best for', 'Repeatable processes', 'Cases that each need different steps'],
        ['Running cost', 'Low: one or two AI calls per run', 'Higher: many AI calls per task'],
        ['Speed', 'Seconds', 'Seconds to minutes'],
        ['Testing', 'Easy: same input, same path', 'Harder: needs test cases and guardrails'],
        ['When it goes wrong', 'Fails at a known step', 'Can take an unexpected path'],
        ['Examples', 'Invoice reading, lead routing, report generation', 'Support replies, research, code review'],
      ]],

      ['h2', 'Which one does my business need?'],
      ['p', 'Answer three questions about the task you want to hand over:'],
      ['ol', [
        '**Are the steps the same every time?** If yes, build AI automation. It will be cheaper and more reliable.',
        '**Does each case need judgement about what to do next?** If yes, an AI agent may be worth it, but only for that part.',
        '**What happens if it gets one wrong?** If a mistake costs money or trust, keep a person approving the final step, whichever you choose.',
      ]],
      ['p', 'In practice the best systems are mostly automation with a small agent inside. The workflow handles the predictable 80%, and the agent handles only the cases that need reasoning.'],

      ['h2', 'What does this look like in real projects?'],
      ['ul', [
        '**AI code review agent:** a bot that reviews every pull request in Gitea, reads the changed files, decides what else in the codebase it needs to look at, and leaves comments. It cut defects reaching production by about 80%.',
        '**LLM test generator (automation):** a fixed pipeline that turns a feature description into test cases. Writing QA tests went from about an hour to about 5 minutes.',
        '**RAG over documents (automation with AI search):** [AsOf](/insights/time-aware-rag-indian-gst-law) answers questions about changing tax rules and cites the exact source text, and the same pattern works for policies, contracts and manuals.',
      ]],

      ['h2', 'How do you keep an AI agent safe?'],
      ['ul', [
        '**Give it as few tools as possible.** An agent that can only read orders cannot refund one.',
        '**Make risky actions need approval.** Refunds, emails to customers and deletions wait for a person to click yes.',
        '**Log every step.** You should be able to see why it did what it did.',
        '**Cite sources.** Answers built from your documents should link to the exact passage, so people can check them.',
        '**Test with real cases before launch,** including the awkward ones.',
      ]],

      ['h2', 'How do you start?'],
      ['p', 'Pick one task that takes your team hours every week and has clear inputs and outputs. Build that first, measure the time saved, then decide whether the next step needs an agent. Starting small keeps the cost low and tells you quickly whether AI is worth more investment.'],
      ['p', 'I build AI agents and AI automation for small businesses and startups in the UK, US, UAE and India, working remotely, with everything running in your own accounts. [Tell me about your task](/contact) and I will tell you honestly which one you need, or whether you need AI at all.'],
    ],
    faq: [
      ['Is an AI chatbot the same as an AI agent?', 'Not always. A chatbot answers questions in a conversation. It becomes an agent when it can also take actions with tools, such as looking up an order, booking a meeting or updating a record.'],
      ['Can n8n build AI agents?', 'Yes. n8n has an AI Agent node that lets a language model choose between tools you connect, so the same workflow can mix fixed automation steps with agent steps.'],
      ['Is AI automation cheaper than an AI agent?', 'Usually, yes. Automation makes one or two AI calls per run, while an agent may make many as it works out its next step, so it costs more to run and takes longer.'],
      ['Do you build AI agents for businesses in the UK, US and UAE?', 'Yes. I work remotely with clients in the UK, US and UAE, with almost a full working-day overlap with the UAE, UK mornings and early afternoons, and US mornings for calls.'],
    ],
  },

  {
    slug: 'signify-phone-presentation-remote-webrtc-hand-gestures',
    bg: '#ed4025', glyph: '✋',
    imageAlt: 'Illustration: a slide reading “Next slide”, a phone used as a laser pointer and a webcam tracking the joints of a hand',
    title: 'How Signify (ppt-remote) works: hand gestures and a phone laser pointer for your slides',
    seoTitle: 'How Signify Works: Gesture & Phone Slide Remote | Pranav T',
    description: 'How ppt-remote, formerly Signify 2.0, turns a webcam into a gesture clicker and a phone into a laser pointer, using MediaPipe, WebRTC and a small Go server.',
    date: '2026-12-03', updated: '2026-12-03',
    tags: ['WebRTC', 'Computer vision', 'Go', 'React', 'MediaPipe'],
    repo: 'ppt-remote',
    answer: 'Signify (now called ppt-remote) is a free presentation remote that runs in the browser. Your laptop webcam reads hand gestures with MediaPipe, running on the GPU in a Web Worker, so slides change without a clicker. Scanning a QR code turns your phone into a remote and gyroscope laser pointer. A small Go server only handles pairing; after that the phone talks to the laptop directly over WebRTC, at about 2 to 10 ms on the same Wi-Fi. Slides and webcam video never leave the laptop.',
    body: [
      ['h2', 'What is Signify?'],
      ['p', 'Signify started as a way to change slides without holding a clicker. Version 1 was built with Django and OpenCV: every webcam frame was sent to the server, and slides came back as JPEGs. It worked, but it was slow and it sent your camera to a server.'],
      ['p', 'Version 2, now called **ppt-remote**, is a rewrite in which the video never leaves your laptop. It does two things:'],
      ['ul', [
        '**Hand gestures:** your laptop webcam turns finger patterns into next, previous, point, draw and undo.',
        '**Phone as a remote:** scan a QR code and your phone becomes a clicker and a gyroscope laser pointer. Nothing to install.',
      ]],

      ['h2', 'How does hand gesture detection work in the browser?'],
      ['p', 'The webcam runs through **MediaPipe Hand Landmarker** on the GPU inside a Web Worker, with only one frame in flight at a time, so the slides never stutter. Each frame is reduced to a simple five-finger pattern: which fingers are up and which are down. A small gesture engine maps those patterns to actions:'],
      ['table', ['Gesture', 'Fingers up'], [
        ['Next slide', 'Pinky'],
        ['Previous slide', 'Thumb'],
        ['Point', 'Index'],
        ['Draw', 'Thumb and index'],
        ['Undo', 'Index, middle and ring'],
        ['Show text', 'Index, middle and pinky'],
      ]],
      ['p', 'Three rules stop accidental triggers. The hand must be above the bottom quarter of the camera view, so resting hands are ignored. A pattern has to be held for about 3 frames. One-shot actions such as next slide have a 1-second cooldown. All of the patterns can be changed on the home page.'],

      ['h2', 'How does the phone pair with the laptop?'],
      ['p', 'The Go server is only a matchmaker. Pairing takes five steps:'],
      ['ol', [
        'The laptop calls `POST /api/sessions` and gets a session ID, a presenter token and a remote token.',
        'The laptop opens a WebSocket and shows a QR code for `/r/{id}`, with the remote token in the URL fragment (`#…`). Browsers never send the fragment to the server, so the token stays out of server logs.',
        'The phone opens the link and the server tells the laptop `peer-joined`.',
        'The server relays the WebRTC offer, answer and ICE candidates between the two.',
        'The WebRTC DataChannels open, the badge switches to “Direct”, and from then on the server is out of the loop.',
      ]],
      ['p', 'Pairing happens on the home page, so the QR code is never projected for the room to scan. Closing the presenter tab ends the session, and a session whose presenter vanishes expires after 90 seconds.'],

      ['h2', 'Why two WebRTC DataChannels?'],
      ['p', 'Pointer movement and button presses need opposite things:'],
      ['ul', [
        '`pointer` is **unordered with no retransmits**, which behaves like UDP. If a frame is lost, the next one replaces it.',
        '`control` is **reliable and ordered**, because a “next slide” press must never be lost or arrive twice.',
      ]],
      ['p', 'Pointer updates are 8-byte binary frames with an absolute screen position and a sequence number. Late frames are dropped, so the dot never drifts or plays catch-up. On the laptop the updates skip React entirely: the laser dot moves with a GPU `translate3d` inside a single `requestAnimationFrame`.'],
      ['table', ['Path', 'Typical latency'], [
        ['Direct, same Wi-Fi (WebRTC)', 'About 2 to 10 ms'],
        ['Through the cloud relay (WebSocket)', '60 to 150 ms'],
      ]],
      ['p', 'If a direct link can’t be made, for example on venue Wi-Fi that isolates devices, the server relays messages over WebSocket instead. It keeps only the latest pointer frame for each client, so there’s never a backlog.'],

      ['h2', 'How does the gyroscope laser pointer work?'],
      ['p', 'The phone reads its gyroscope and turns rotation into an absolute position on the screen. Rotation is measured relative to how you’re holding the phone, so the angle doesn’t matter. It then goes through acceleration, drift correction and light smoothing.'],
      ['p', 'Hold **Pointer** to point. Every press re-centres the dot, so drift never builds up and there’s nothing to calibrate. While holding, drag down to draw and drag up to stop. Phones without a gyroscope get a touchpad mode instead.'],
      ['note', 'The phone only shares motion data over HTTPS. A plain `http://` address on your local network won’t show the laser pointer, so local testing needs a tunnel such as cloudflared or ngrok.'],

      ['h2', 'What files does it support?'],
      ['p', 'PDFs render in the browser with pdf.js and are never uploaded. PowerPoint, PPTX and ODP files are uploaded once, converted to PDF on the server with headless LibreOffice, and sent back. Animations and transitions are flattened in that conversion.'],

      ['h2', 'What is it built with?'],
      ['ul', [
        '**Frontend:** React 19, strict TypeScript, Vite, pdf.js, MediaPipe Tasks Vision, GSAP',
        '**Backend:** Go (standard library plus coder/websocket) and headless LibreOffice',
        '**Protocols:** WebRTC DataChannels, plus WebSocket for signalling and the relay fallback',
        '**Deploy:** one Go binary with the frontend embedded, a Docker image, or a Render Blueprint',
      ]],
    ],
    faq: [
      ['Can I use my phone as a laser pointer for presentations without an app?', 'Yes. Open ppt-remote on your laptop, scan the QR code with your phone and hold Pointer. The phone’s gyroscope moves a laser dot on the slides. It works in the phone’s browser on iPhone and Android; iPhone asks for motion access first.'],
      ['Does ppt-remote send my webcam video to a server?', 'No. Hand gestures are detected in the browser with MediaPipe, and PDFs are rendered locally with pdf.js. Only PowerPoint files are uploaded, once, to be converted to PDF.'],
      ['Why does the pointer sometimes lag on office Wi-Fi?', 'Many office and venue networks stop devices talking to each other, so the connection falls back to the cloud relay at 60 to 150 ms. Using a phone hotspot or adding a TURN server restores the direct link.'],
      ['What was Signify 2.0?', 'It was the earlier name of ppt-remote. Version 1, built with Django and OpenCV, sent webcam frames to a server; version 2 runs gesture detection entirely in the browser.'],
    ],
  },

  {
    slug: 'video-reverse-engineer-viral-edit-to-code',
    bg: '#d3ff43', glyph: '🎬',
    imageAlt: 'Illustration: a film strip, an edit timeline with the detected cuts and the edit rebuilt as code',
    title: 'How I reverse-engineer a viral video edit into code, cut by cut',
    seoTitle: 'Reverse-Engineer a Viral Video Edit into Code | Pranav T',
    description: 'How Video Reverse Engineer turns a TikTok, Reel or trailer into a beat-synced timeline of every cut, zoom and caption, then re-renders it with your clips.',
    date: '2026-12-03', updated: '2026-12-03',
    tags: ['Video', 'Python', 'Computer vision', 'Audio', 'Open source'],
    repo: 'video-reverse-engineer',
    answer: 'Video Reverse Engineer (editast) is an open-source Python tool that reads a finished video and writes down how it was edited. It produces an Edit AST: every cut, transition, zoom, speed ramp and caption, with timestamps, aligned to the music’s beats and drop. It runs offline on a CPU (a 52-second trailer takes about 25 seconds) and scores 0.994 overall on its held-out benchmark. The same AST then works as a template: point it at your own clips and song and it renders a new edit with the cuts landing on the beat.',
    body: [
      ['h2', 'What does it actually produce?'],
      ['p', 'Short-form edits follow patterns: a hook, a build, a drop, cuts on the beat, a zoom on the bass hit. I wanted to see those patterns as data, not guess them frame by frame. So `editast` turns a video into an **Edit AST**, an abstract syntax tree of the edit, like a compiler does for code:'],
      ['ul', [
        '**media:** size, frame rate, duration and aspect ratio',
        '**music:** BPM, beat grid, downbeats, drops, energy and sections',
        '**timeline:** sections (hook, build, drop, outro) made of shots, each with its timing, length in beats, whether it lands on a beat, and its effects and transition',
        '**overlays:** burned-in captions, with timing for each word',
        '**patterns:** editing rules it infers, such as “cut on every beat during the drop”',
        '**stats:** pacing, shot lengths, the share of cuts on the beat, and the mix of effects',
      ]],
      ['p', 'You get it as JSON (with a JSON Schema), as a readable `.edit` script that converts back to JSON without losing anything, and as an interactive HTML timeline.'],

      ['h2', 'How does the analysis pipeline work?'],
      ['p', 'Frames are decoded with a 320-pixel long side at a constant frame rate, alongside mono audio. Then six analysers run:'],
      ['table', ['Analyser', 'What it finds', 'How'], [
        ['shots', 'Cuts, flashes, fades, dissolves', 'Frame differences with adaptive thresholds'],
        ['motion', 'Zoom, pan, rotation, shake', 'Feature tracking plus RANSAC similarity transforms, with fitted easing curves'],
        ['timefx', 'Speed ramps, slow motion, freezes', 'How fast the motion changes over time'],
        ['look', 'Colour grade, black and white, blur, invert, RGB split, letterbox', 'Per-frame image statistics'],
        ['text', 'Captions and burned-in text', 'Offline OCR with RapidOCR, tracked across frames'],
        ['audio', 'Tempo, beats, downbeats, drops, sections', 'Dynamic-programming beat tracking with numpy and scipy'],
      ]],
      ['p', 'A build step then puts it together: it groups shots into sections, lines cuts up with beats, finds the repeated patterns and computes the stats.'],

      ['h2', 'How accurate is it?'],
      ['p', 'Checking an edit by hand is slow, so the tool tests itself. The `bench` command creates synthetic edits from a known AST, renders them, analyses the result and scores the match:'],
      ['table', ['Benchmark', 'Overall', 'Cuts F1', 'Effects F1', 'Beats F', 'Text F1'], [
        ['Held-out seeds 100 to 107', '0.994', '0.995', '0.982', '0.988', '1.000'],
        ['Seeds 0 to 3', '0.999', '1.000', '1.000', '0.993', '1.000'],
      ]],
      ['p', 'On real footage, the 52-second Sintel trailer, shot boundaries scored 0.95 precision and 1.00 recall against hand labels. Across 10 car-edit YouTube Shorts with 1.1 to 9.4 million views, 73% to 97% of cuts landed on a beat, and the drop came 35% to 61% of the way into the video.'],

      ['h2', 'How do you reuse an edit on your own footage?'],
      ['p', 'The AST works as a template. `fit` stretches it to a new song so the cuts land on that song’s beats and the template’s drop lines up with the song’s drop. Give it several templates and it ranks them by how little each has to change. `render` then builds the video from your clips:'],
      ['code', 'pip install editast\n\neditast analyze https://youtube.com/shorts/…        # JSON, .edit script and HTML report\neditast show edit.json --format summary\neditast render edit.json --clips ./my-clips --music song.mp3 --fit -o out.mp4', 'bash'],
      ['p', 'The full loop (analyse, re-time, render, analyse again) is tested end to end, so a rendered edit can be checked against the template it came from.'],

      ['h2', 'What doesn’t it get right yet?'],
      ['ul', [
        'About a quarter of speed ramps are missed on the benchmark, because speed detection is tuned to avoid false positives.',
        'Long dissolves are found, but their start time is often placed a little late.',
        'A dissolve into a title card is reported as a hard cut.',
        'On real car edits, static-noise glitch transitions split into many tiny shots, the beat tracker can lock onto off-beats, and number plates can show up as captions.',
      ]],
      ['note', 'Everything runs offline on a CPU. ffmpeg comes bundled, and URLs are downloaded with yt-dlp, so there are no API keys and no uploads.'],
    ],
    faq: [
      ['Can I find out which effects and transitions a TikTok or Reel uses?', 'Yes. Run editast analyze on the file or its URL. The report lists every cut, transition (flash, fade, dissolve, whip, zoom, spin, glitch), zoom, shake, speed ramp and caption with timestamps.'],
      ['Can it copy an edit onto my own clips and music?', 'Yes. editast render takes the analysed edit, your clips folder and a song. With --fit it moves the cuts onto the new song’s beats and lines up the drop.'],
      ['Does it need a GPU or an API key?', 'No. It runs offline on a normal laptop CPU; a 52-second trailer takes about 25 seconds to analyse.'],
      ['How accurate is the cut detection?', 'On held-out synthetic edits, cut detection scores 0.995 F1, and on the real Sintel trailer it found every shot boundary (recall 1.00) at 0.95 precision.'],
    ],
  },

  {
    slug: 'time-aware-rag-indian-gst-law',
    bg: '#f197ea', glyph: '🧠', // home card colour and icon
    imageAlt: 'Illustration: three versions of a rule on a timeline, a pin on one date and an answer citing version 2',
    title: 'Time-aware RAG: how I built AsOf to answer “what was the GST rule on date X?”',
    seoTitle: 'Time-Aware RAG: Stop AI Citing Outdated Rules | Pranav T',
    description: 'Standard RAG often cites the wrong version of a changing law or policy. How AsOf makes time part of retrieval with PostgreSQL date ranges and hybrid search.',
    date: '2026-12-03', updated: '2026-12-09',
    tags: ['RAG', 'AI', 'PostgreSQL', 'pgvector', 'GST', 'Legal tech'],
    repo: 'asof-time-aware-rag-gst',
    answer: 'A standard RAG pipeline retrieves the most similar text, so for versioned data like tax law it confidently cites a version that was not in force on the date asked. AsOf fixes this by making time part of retrieval: every chunk stores a validity date range, the date filter runs in SQL before the LLM sees anything, and every quote in an answer is checked against its source. On a 49-question benchmark it reached 64.1% answer accuracy versus 38.5% for a standard RAG, with 0% stale citations versus 28.6%.',
    body: [
      ['h2', 'Why does standard RAG give wrong answers for versioned data?'],
      ['p', 'Most RAG tutorials teach you to retrieve the most similar text. For versioned data, that gets you a confident wrong answer.'],
      ['p', 'Law is versioned. Rule 36(4) of the CGST Rules changed from a 20% provisional ITC cap to 10%, then 5%, and was later replaced entirely. A standard RAG pipeline returns whichever version sounds most similar to the question, cites a real notification, and is wrong for the date that matters.'],
      ['p', 'The best way to learn Retrieval-Augmented Generation is to build it on a hard problem. So I built **AsOf**, an open-source, time-aware RAG system for Indian GST law. It answers one question: “What was the rule on date X?”'],

      ['h2', 'How do you make time part of retrieval?'],
      ['p', 'Every chunk stores a half-open validity range `[valid_from, valid_to)` as a PostgreSQL `daterange`. The date filter runs in SQL, before the LLM sees anything:'],
      ['code', "SELECT id, text\nFROM chunks\nWHERE validity @> DATE '2020-02-15'   -- only law in force on that date\nORDER BY embedding <=> :query_embedding\nLIMIT 30;", 'sql'],
      ['p', 'Leaving dates to the model doesn’t work, because it mixes versions. If an outdated version never reaches the prompt, the model can’t cite it.'],

      ['h2', 'Do you need a separate vector database?'],
      ['p', 'No. PostgreSQL with pgvector handles all of it in a single query:'],
      ['ul', [
        'HNSW vector search for semantic similarity',
        'Full-text search with `tsvector` and a GIN index for exact legal terms',
        'Date ranges with a GiST index for the validity filter',
        'The amendment graph that links rule versions together',
      ]],
      ['p', 'One database means one place to filter by date, and no syncing between a vector store and the source of truth.'],

      ['h2', 'How does hybrid search with Reciprocal Rank Fusion work here?'],
      ['p', 'Three retrievers run side by side: vector similarity, keyword match, and explicit rule-reference matches (for example a question that names “Rule 36(4)”). Their rankings are merged with Reciprocal Rank Fusion (k = 60), which rewards documents that rank well in several lists without having to compare raw scores.'],
      ['p', 'A cross-encoder reranker (Nemotron Rerank 8B) then narrows 30 candidates down to 8, with at most 2 chunks per document so one long notification can’t crowd out the rest.'],

      ['h2', 'How are amendments tracked?'],
      ['p', 'An LLM extracts “amends”, “substitutes”, “omits” and “supersedes” relations between documents. Each relation must quote its source text verbatim, or it is discarded. The surviving relations become rule-version chains with validity dates, which is what fills in `valid_from` and `valid_to`.'],

      ['h2', 'How do you stop the model from inventing citations?'],
      ['p', 'Trust nothing without a quote. Every quote cited in an answer is checked against its source, using an exact match or a fuzzy match of at least 85%, where numbers and negations must line up exactly. A quote that says “10%” can’t pass as one that says “20%”. If the sources don’t support an answer, the system declines instead of guessing.'],

      ['h2', 'How much better is it than standard RAG?'],
      ['p', 'Same corpus, same LLM, same embeddings, on a 49-question benchmark:'],
      ['table', ['Metric', 'AsOf', 'Standard RAG'], [
        ['Answer accuracy', '64.1%', '38.5%'],
        ['Correct document ranked #1', '59.0%', '20.5%'],
        ['Stale citations (law not in force on the date asked)', '0%', '28.6%'],
      ]],
      ['note', 'The benchmark is small and a full re-run is pending; the repository explains why.'],

      ['h2', 'What does it run on?'],
      ['p', 'The whole stack runs on free tiers: Python, FastAPI, NVIDIA Nemotron for the LLM and embeddings, OpenRouter, and Neon Postgres.'],

      ['h2', 'Where else does this pattern apply?'],
      ['p', 'Any versioned rulebook: RBI directions, SEBI circulars, the UK FCA Handbook, US federal regulations, UAE VAT rules, insurance policy wordings, HR policies and technical standards. Anywhere the right answer depends on the date, the date has to be part of retrieval, not something the model works out.'],
      ['p', 'You won’t learn chunking, reranking or grounding properly from a diagram. Clone the repository, run `asof ask` in both modes, and see where the baseline breaks.'],
    ],
    faq: [
      ['What is time-aware RAG?', 'Retrieval-Augmented Generation that only retrieves text that was valid on a given date. Each chunk carries a validity range, and retrieval filters on it before the language model sees anything, so answers reflect the version in force on that date.'],
      ['Why not just tell the LLM the date in the prompt?', 'Because the model still sees every version and mixes them. Filtering by date in the database removes outdated versions before generation, so they cannot be cited.'],
      ['Can pgvector replace a dedicated vector database for RAG?', 'For many projects, yes. PostgreSQL with pgvector can run HNSW vector search, full-text search and date-range filters in one query, which keeps filtering and data in a single place.'],
      ['Can you build a RAG system or AI chatbot over my company’s documents?', 'Yes. I build RAG search and AI chatbots over policies, contracts, manuals and knowledge bases for businesses in the UK, US, UAE and India, with citations on every answer and the data kept in your own cloud account.'],
    ],
  },

  {
    slug: 'websocket-kubernetes-redis-pubsub',
    bg: '#d3ff43', glyph: '🔌',
    imageAlt: 'Illustration: three Kubernetes pods linked through Redis Pub/Sub to three browser windows',
    title: 'Why WebSocket responses disappear in Kubernetes, and how Redis Pub/Sub fixes it',
    seoTitle: 'WebSockets on Kubernetes: Redis Pub/Sub Fix | Pranav T',
    description: 'A WebSocket lives on one pod, but the next request can hit another. Why responses vanish on Kubernetes, and how Redis Pub/Sub routes them back.',
    date: '2026-12-03', updated: '2026-12-03',
    tags: ['Kubernetes', 'WebSockets', 'Redis', 'Backend', 'Scaling'],
    answer: 'A WebSocket connection is pinned to the pod it first connected to, but later HTTP requests can be load-balanced to any pod. The pod that does the work then has no socket to send the result on, so the user waits forever. The fix is Redis Pub/Sub: every pod subscribes to a channel, the pod that handles a request publishes the result, and the pod that holds the user’s socket delivers it. Unlike sticky sessions, this keeps working when pods restart or scale.',
    body: [
      ['h2', 'Why do WebSocket responses go missing in Kubernetes?'],
      ['p', 'My WebSocket responses were disappearing in Kubernetes. The bug wasn’t in my code.'],
      ['ol', [
        'A user opens a WebSocket and it connects to Pod 1. That connection stays on Pod 1.',
        'The same user sends a request. The load balancer can send it to any pod, and it lands on Pod 3.',
        'Pod 3 does the work, but it can’t send the result back: the user’s socket is on Pod 1.',
        'The user just keeps waiting.',
      ]],
      ['p', 'With one replica you never see it. Scale to two or more and it starts failing some of the time, which makes it look like a flaky bug rather than an architecture problem.'],

      ['h2', 'How does Redis Pub/Sub fix it?'],
      ['ul', [
        'Every pod subscribes to a Redis channel when it starts.',
        'The pod that handles the request publishes the result to Redis, tagged with the user it belongs to.',
        'The pod that holds that user’s socket picks it up and pushes it to the user. The other pods ignore it.',
      ]],
      ['p', 'Now it doesn’t matter which pod handles the request. The response always reaches the right socket.'],

      ['h2', 'What does the code look like?'],
      ['p', 'A minimal version in Python with `redis.asyncio`. Each pod keeps a map of the sockets it holds, listens on one channel, and only sends messages for users it actually has:'],
      ['code', `import json
import redis.asyncio as redis

r = redis.from_url(REDIS_URL)
sockets = {}  # user_id -> WebSocket held by THIS pod

async def listen():
    """Runs once per pod, started at boot."""
    pubsub = r.pubsub()
    await pubsub.subscribe("ws-results")
    async for msg in pubsub.listen():
        if msg["type"] != "message":
            continue
        data = json.loads(msg["data"])
        ws = sockets.get(data["user_id"])
        if ws:  # only the pod holding the socket sends it
            await ws.send_json(data["payload"])

async def publish_result(user_id, payload):
    """Any pod, after it finishes the work."""
    await r.publish("ws-results", json.dumps({"user_id": user_id, "payload": payload}))`, 'python'],

      ['h2', 'Why not just use sticky sessions?'],
      ['p', 'Sticky sessions route a user’s requests back to the same pod, and they can help. But they break when pods restart or scale: the pod a user was stuck to disappears, or new pods take traffic the old routing doesn’t know about. Pub/Sub works however many pods you’re running.'],
      ['table', ['', 'Sticky sessions', 'Redis Pub/Sub'], [
        ['Pod restarts', 'User loses their pod', 'Unaffected'],
        ['Scaling up or down', 'Routing goes stale', 'Unaffected'],
        ['Load spread', 'Can get uneven', 'Any pod can take any request'],
        ['Extra infrastructure', 'None', 'A Redis instance'],
      ]],

      ['h2', 'What are the limits of this approach?'],
      ['ul', [
        'Redis Pub/Sub is fire-and-forget. If the user disconnected and no pod holds their socket, the message is dropped. If results must survive a reconnect, store them (for example in a Redis Stream or the database) and replay on reconnect.',
        'Every pod receives every message on the channel. That is fine for most apps; at very high volume, use one channel per user or shard channels across pods.',
      ]],
    ],
    faq: [
      ['Why does my WebSocket work locally but not in Kubernetes?', 'Locally there is one server process, so the request and the socket are always in the same place. In Kubernetes with several replicas, the request can land on a different pod from the one holding the socket.'],
      ['Do sticky sessions fix WebSockets in Kubernetes?', 'Partly. They keep a user on one pod, but they break when that pod restarts or the deployment scales. A shared message bus such as Redis Pub/Sub works regardless of pod count.'],
      ['Is Redis Pub/Sub reliable enough for WebSocket messages?', 'It delivers to whoever is subscribed at that moment and keeps nothing. For results that must not be lost, combine it with storage such as Redis Streams and replay missed messages when the client reconnects.'],
    ],
  },

  {
    slug: 'do-kubernetes-pods-have-their-own-kernel',
    bg: '#6130eb', glyph: '🐧',
    imageAlt: 'Illustration: three pods with containers sitting on one shared Linux kernel, above the node',
    title: 'Do Kubernetes pods have their own Linux kernel? No, and here’s why',
    seoTitle: 'Do Kubernetes Pods Have Their Own Kernel? | Pranav T',
    description: 'Every container shares the host kernel. How namespaces and cgroups make pods feel like separate machines, and what that means for speed and security.',
    date: '2026-12-03', updated: '2026-12-03',
    tags: ['Kubernetes', 'Linux', 'Containers', 'DevOps', 'Security'],
    answer: 'No. Every container on a Kubernetes node shares the host’s single Linux kernel. Two kernel features make containers feel like separate machines: namespaces control what a container can see (processes, network, hostname, mounts, users), and cgroups control what it can use (CPU, memory, I/O). That is why containers start in milliseconds, and also why a kernel vulnerability can affect every container on the node.',
    body: [
      ['h2', 'Does every pod run its own kernel?'],
      ['p', 'I used to think every Kubernetes pod had its own Linux kernel. While working one day I wondered: if I run 50 pods on a node, are there 50 kernels running?'],
      ['p', 'The answer: no. There’s just one. Every container on a node shares the host’s Linux kernel. You can see it yourself: run `uname -r` inside any container and it prints the node’s kernel version.'],

      ['h2', 'What makes containers feel like separate machines?'],
      ['p', 'Two kernel features. **Namespaces** control what a container can see:'],
      ['ul', [
        'PID namespace: its own process IDs, so it sees itself as PID 1',
        'Network namespace: its own network stack, interfaces and ports',
        'UTS namespace: its own hostname',
        'Mount namespace: its own filesystem mount points',
        'User namespace: its own user and group IDs',
      ]],
      ['p', '**cgroups** (control groups) control what a container can use: CPU, memory and I/O limits. The `resources.requests` and `resources.limits` you set on a pod end up as cgroup settings on the node.'],
      ['p', 'Containers in the same pod go one step further and share a network namespace, which is why they can reach each other on `localhost`.'],

      ['h2', 'Who sets this up?'],
      ['p', 'The container runtime. When a pod starts, the kubelet asks the runtime (containerd, which uses runc underneath) to create the containers, and runc sets up the namespaces and cgroups. Each container gets an isolated view of the system, but they all run on the same kernel underneath.'],

      ['h2', 'Why does a shared kernel matter?'],
      ['ul', [
        'Containers start in milliseconds, because there is no operating system to boot.',
        'They are far lighter than virtual machines: no guest kernel, no duplicated OS memory.',
        'A kernel vulnerability can affect every container on the node, because they all trust the same kernel.',
      ]],
      ['table', ['', 'Container', 'Virtual machine'], [
        ['Kernel', 'Shared with the host', 'Its own guest kernel'],
        ['Start-up time', 'Milliseconds', 'Seconds to minutes'],
        ['Isolation boundary', 'Namespaces and cgroups', 'Hypervisor'],
        ['Overhead', 'Very low', 'Higher'],
      ]],

      ['h2', 'How do you get stronger isolation when you need it?'],
      ['p', 'That shared-kernel risk is why sandboxed runtimes exist. **gVisor** puts a user-space kernel between the container and the host, so most system calls never reach the real kernel. **Kata Containers** runs each pod inside a lightweight virtual machine with its own kernel. Both plug into Kubernetes through a RuntimeClass, so you can use them only for untrusted workloads.'],
      ['note', 'Containers aren’t mini VMs. They’re isolated processes.'],
    ],
    faq: [
      ['Do Docker containers have their own kernel?', 'No. Docker containers, like Kubernetes containers, share the host’s kernel. Running uname -r inside a container shows the host’s kernel version.'],
      ['What is the difference between namespaces and cgroups?', 'Namespaces limit what a process can see, such as process IDs, network and mounts. cgroups limit what it can use, such as CPU, memory and I/O.'],
      ['Are containers less secure than virtual machines?', 'They have a thinner isolation boundary because they share one kernel, so a kernel exploit can reach every container on the node. Sandboxed runtimes such as gVisor or Kata Containers add a stronger boundary when needed.'],
    ],
  },
];

// reading time in minutes, from all the text in an article
export const readMinutes = a => {
  const text = [a.answer, ...a.body.flatMap(b => (Array.isArray(b[1]) ? b[1].flat(2) : [b[1]])), ...a.faq.flat()].join(' ');
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
};
export const articleUrl = a => '/insights/' + a.slug;
// illustration for cards (square, solid background in a.bg) and the 1200x630 link-preview version
export const articleImage = a => '/insights/' + a.slug + '.webp';
export const articleOg = a => '/insights/' + a.slug + '-og.jpg';
export const formatDate = (d, locale = 'en-GB') => new Date(d + 'T00:00:00Z').toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
