// ---------- conteúdo ----------
// Para trocar um projeto, edite só este bloco. Cada texto é [português, inglês].
const PROJECTS = [
  {
    id: 'omni',
    kind: 'soft',
    name: 'OMNI',
    short: [
      'Monitora um servidor e procura falhas de segurança nele.',
      'Monitors a server and looks for security flaws in it.',
    ],
    lead: [
      'Roda na mesma máquina do servidor e junta tudo em um painel: captura o tráfego como um pequeno Wireshark, testa os serviços de tempos em tempos e executa ferramentas como Nmap e Nuclei em contêineres descartáveis. Também detecta ataques, como força bruta e picos de tráfego, e avisa por e-mail.',
      'It runs on the same machine as the server and brings everything into one dashboard: it captures traffic like a small Wireshark, tests services on a schedule and runs tools such as Nmap and Nuclei in throwaway containers. It also detects attacks, such as brute force and traffic spikes, and sends email alerts.',
    ],
    role: ['Projeto em dupla', 'Built by two people'],
    stack: 'Go, React, TypeScript, SQLite, Docker',
    links: [['GitHub', 'https://github.com/MiguelDev-GH/Omni']],
    nodes: [
      ['srv', 0, 0.5, ['Servidor', 'Server'], ['tráfego, serviços', 'traffic, services']],
      ['sn', 1, 0, ['Captura', 'Capture'], 'gopacket'],
      ['ar', 1, 1, ['Arsenal', 'Arsenal'], 'Nmap, Nuclei'],
      ['ag', 2, 0.5, ['Agregador', 'Aggregator'], 'Go + SQLite'],
      ['ui', 3, 0.5, ['Painel', 'Dashboard'], 'React'],
    ],
    edges: ['srv-sn', 'srv-ar', 'sn-ag', 'ar-ag', 'ag-ui'],
  },
  {
    id: 'bentester',
    kind: 'soft',
    name: 'BenTester',
    short: [
      'Analisa a segurança de aplicações e arquivos e gera um relatório.',
      'Checks the security of apps and files and writes a report.',
    ],
    lead: [
      'A pessoa envia um link, um arquivo ou um alvo de teste. O sistema varre, pede a um modelo de IA que explique as falhas e entrega um relatório em PDF. Todos os testes rodam em um laboratório isolado.',
      'You send a link, a file or a test target. The system scans it, asks an AI model to explain the flaws and returns a PDF report. Every test runs inside an isolated lab.',
    ],
    role: ['Scrum Master da equipe', 'Scrum Master of the team'],
    stack: 'React, FastAPI, LangChain, Nmap, Docker',
    links: [['GitHub', 'https://github.com/MiguelDev-GH/BenTester']],
    nodes: [
      ['ui', 0, 0.5, ['Painel', 'Dashboard'], 'React'],
      ['api', 1, 0.5, ['API', 'API'], 'FastAPI'],
      ['sc', 2, 0, ['Varredura', 'Scanner'], 'Nmap'],
      ['ai', 2, 1, ['Análise por IA', 'AI analysis'], 'LangChain'],
      ['lab', 3, 0, ['Alvo de teste', 'Test target'], 'Juice Shop'],
      ['pdf', 3, 1, ['Relatório', 'Report'], 'PDF'],
    ],
    edges: ['ui-api', 'api-sc', 'api-ai', 'sc-lab', 'ai-pdf'],
  },
  {
    id: 'pc-overview',
    kind: 'soft',
    name: 'PC-Overview',
    short: ['Mostra o hardware do computador em tempo real.', 'Shows your computer hardware in real time.'],
    lead: [
      'Roda no próprio computador e reúne processador, placa de vídeo, memória, discos e rede em um painel. Temperatura e uso se atualizam a cada 1,5 segundo.',
      'Runs on your own machine and gathers CPU, graphics card, memory, disks and network in one dashboard. Temperature and usage refresh every 1.5 seconds.',
    ],
    role: ['Projeto solo, full-stack', 'Solo project, full-stack'],
    stack: 'React, TypeScript, Node, Express',
    links: [['GitHub', 'https://github.com/MiguelDev-GH/PC-Overview']],
    nodes: [
      ['hw', 0, 0.5, ['Computador', 'Computer'], 'CPU, GPU, RAM'],
      ['si', 1, 0.5, ['Leitura', 'Reader'], 'systeminformation'],
      ['api', 2, 0.5, ['API local', 'Local API'], 'Node + Express'],
      ['ui', 3, 0.5, ['Painel', 'Dashboard'], 'React'],
    ],
    edges: ['hw-si', 'si-api', 'api-ui'],
  },
  {
    id: 'prompt-it',
    kind: 'soft',
    name: 'Prompt-it',
    short: [
      'Busca, publica e versiona prompts pelo terminal.',
      'Find, publish and version prompts from the terminal.',
    ],
    lead: [
      'O Prompt Integration Toolkit junta um site e uma ferramenta de linha de comando, instalada pelo NPM. Com ela dá para publicar prompts e levar contexto direto para agentes como Claude Code, Codex e Antigravity.',
      'Prompt Integration Toolkit pairs a website with a command-line tool installed from NPM. It publishes prompts and sends context straight to agents such as Claude Code, Codex and Antigravity.',
    ],
    role: ['Projeto solo, full-stack', 'Solo project, full-stack'],
    stack: 'TypeScript, React, Supabase, Commander, Chalk',
    links: [
      ['Site', 'https://prompt-integration-toolkit.github.io/website/'],
      ['GitHub', 'https://github.com/prompt-integration-toolkit'],
    ],
    nodes: [
      ['web', 0, 0, ['Site', 'Website'], 'React'],
      ['cli', 0, 1, ['Terminal', 'Terminal'], 'TypeScript'],
      ['db', 1.5, 0, ['Prompts e contas', 'Prompts and accounts'], 'Supabase'],
      ['ad', 1.5, 1, ['Adaptadores', 'Adapters'], 'TypeScript'],
      ['ag', 3, 1, ['Agentes', 'Agents'], 'Claude Code, Codex'],
    ],
    edges: ['web-db', 'cli-db', 'cli-ad', 'ad-ag'],
  },
  {
    id: 'noxgui',
    kind: 'soft',
    draft: 1,
    name: 'NoxGUI',
    short: [
      'Interfaces em C++ compiladas para binário nativo.',
      'C++ interfaces compiled to a native binary.',
    ],
    lead: [
      'Um framework de interface com editor próprio. O estilo é escrito em NoxCSS e vira tabelas estáticas em C++, então o programa final não precisa interpretar nada enquanto roda.',
      'A GUI framework with its own editor. Styles are written in NoxCSS and become static C++ tables, so the final program has nothing to interpret while it runs.',
    ],
    role: ['A definir', 'To be written'],
    stack: 'C++, OpenGL, Rust, Tauri, Svelte',
    links: [],
    nodes: [
      ['ed', 0, 0.5, ['Editor', 'Editor'], 'Tauri + Svelte'],
      ['css', 1, 0, ['Estilo', 'Styles'], 'NoxCSS'],
      ['cpp', 1, 1, ['Interface', 'Interface'], 'C++'],
      ['en', 2, 0.5, ['Engine', 'Engine'], 'OpenGL, NanoVG'],
      ['bin', 3, 0.5, ['Programa', 'Program'], ['binário nativo', 'native binary']],
    ],
    edges: ['ed-css', 'ed-cpp', 'css-en', 'cpp-en', 'en-bin'],
  },
  {
    id: 'robo',
    kind: 'hard',
    draft: 1,
    name: 'KwidFC',
    short: [
      'Robô semiautônomo que segue a linha e coleta um cubo.',
      'Semi-autonomous robot that follows a line and picks up a cube.',
    ],
    lead: [
      'Robô feito em grupo na faculdade para o Autonomous Explorer Robot Challenge, no IDP. Ele segue a linha sozinho e passa para o controle manual na hora de alinhar o ímã e pegar o cubo. A página de controle é servida pelo próprio ESP32.',
      'A robot built by a group at college for the Autonomous Explorer Robot Challenge, at IDP. It follows the line by itself and switches to manual control to align the magnet and pick up the cube. The ESP32 itself serves the control page.',
    ],
    role: ['Projeto em grupo', 'Group project'],
    stack: 'ESP32, C++, HTML, JavaScript',
    links: [],
    nodes: [
      ['web', 0, 0.5, ['Página de controle', 'Control page'], 'Wi-Fi'],
      ['esp', 1.5, 0.5, ['Controle', 'Controller'], 'ESP32'],
      ['se', 3, 0, ['Sensores', 'Sensors'], ''],
      ['mo', 3, 1, ['Motores', 'Motors'], ''],
    ],
    edges: ['web-esp', 'esp-se', 'esp-mo'],
  },
  {
    id: 'assistente',
    kind: 'hard',
    draft: 1,
    name: ['Assistente de voz', 'Voice assistant'],
    short: ['Um assistente de voz caseiro em um ESP32-S3.', 'A home-made voice assistant on an ESP32-S3.'],
    lead: [
      'Escuta o que eu falo, manda para um modelo de linguagem e responde com voz sintetizada. O próximo passo é um painel com tela LCD e joystick para comandar o quarto.',
      'It listens to me, sends the words to a language model and answers with a synthetic voice. Next comes a panel with an LCD and a joystick to control the room.',
    ],
    role: ['Projeto pessoal', 'Personal project'],
    stack: 'ESP32-S3, C++, GPT, ElevenLabs',
    links: [],
    nodes: [
      ['v', 0, 0.5, ['Voz', 'Voice'], ''],
      ['esp', 1, 0.5, ['Placa', 'Board'], 'ESP32-S3'],
      ['gpt', 2, 0, ['Resposta', 'Answer'], 'GPT'],
      ['el', 3, 0.5, ['Fala', 'Speech'], 'ElevenLabs'],
    ],
    edges: ['v-esp', 'esp-gpt', 'gpt-el', 'el-esp'],
  },
];
const TIME = [
  // em ordem de quando começou; o 1 no fim marca o que ainda está em andamento
  [
    '2022–2024',
    ['Curso de TI integrado, CEMIC', 'Integrated IT course, CEMIC'],
    ['Ensino médio técnico', 'Technical high school'],
  ],
  [
    '2025–2028',
    ['Engenharia de Software, IDP', 'Software Engineering, IDP'],
    ['4º semestre', '4th semester'],
    1,
  ],
  [
    'mai 2025',
    ['Hackathon Soluções Inteligentes com IA, IDP', 'Smart Solutions with AI hackathon, IDP'],
    ['Solução integrada a IA', 'A solution built on AI'],
  ],
  [
    'jul 2025',
    ['Imersão em DevOps, Alura', 'DevOps immersion, Alura'],
    ['Docker e CI/CD', 'Docker and CI/CD'],
  ],
  [
    'jun 2026',
    ['Oficina de Eletrônica Básica, IDP', 'Basic electronics workshop, IDP'],
    ['Componentes e elétrica', 'Components and circuits'],
  ],
  [
    'jun 2026',
    ['Workshop Docker, IDP', 'Docker workshop, IDP'],
    ['Contêineres na prática', 'Hands-on containers'],
  ],
  [
    'jul 2026',
    ['Workshop CTF, IDP', 'CTF workshop, IDP'],
    ['Ferramentas de cibersegurança', 'Cybersecurity tools'],
  ],
];
const KIT = [
  [
    ['Algoritmos', 'Algorithms'],
    'C, C++, Python',
    '<circle cx="12" cy="4" r="2"/><circle cx="5" cy="20" r="2"/><circle cx="19" cy="20" r="2"/><circle cx="12" cy="12" r="1.500"/><path class="dr" pathLength="1" d="M12 6v4.500"/><path class="dr d2" pathLength="1" d="M11 13l-5 5.200M13 13l5 5.200"/>',
  ],
  [
    ['Front-end', 'Front-end'],
    'React, TypeScript, Tailwind, HTML, CSS, Axios, Streamlit',
    '<rect x="2.500" y="4" width="19" height="16" rx="2.500"/><path d="M2.500 8.500h19"/><path class="dr" pathLength="1" d="M6 12.500h7"/><path class="dr d2" pathLength="1" d="M6 16h11"/>',
  ],
  [
    ['APIs', 'APIs'],
    'Node, Express, Nest, FastAPI',
    '<path class="sr" d="M4 8h15M15 4l4 4-4 4"/><path class="sl" d="M20 16H5M9 12l-4 4 4 4"/>',
  ],
  [
    ['Bancos de dados', 'Databases'],
    [
      'MySQL, Postgres, Supabase, MongoDB, Cassandra, Redis, Neo4j. ORMs: Prisma e Sequelize',
      'MySQL, Postgres, Supabase, MongoDB, Cassandra, Redis, Neo4j. ORMs: Prisma and Sequelize',
    ],
    '<path class="fall d3" d="M4 14.500v4c0 1.700 3.600 3 8 3s8-1.300 8-3v-4"/><path class="fall d2" d="M4 10v3.500c0 1.700 3.600 3 8 3s8-1.300 8-3V10"/><path class="fall" d="M4 5.500v3.500c0 1.700 3.600 3 8 3s8-1.300 8-3V5.500"/><ellipse cx="12" cy="5.500" rx="8" ry="3"/>',
  ],
  [
    ['Contêineres', 'Containers'],
    'Docker, Docker Compose',
    '<rect class="fall" x="2.500" y="13" width="9" height="8" rx="1"/><rect class="fall d2" x="12.500" y="13" width="9" height="8" rx="1"/><rect class="fall d3" x="7.500" y="4" width="9" height="8" rx="1"/>',
  ],
  [
    ['Versionamento e CI/CD', 'Version control and CI/CD'],
    'Git, GitHub, GitHub Actions, NPM, PyPI',
    '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path class="dr" pathLength="1" d="M6 17V7"/><path class="dr d2" pathLength="1" d="M18 10c0 5-7 3-11 7.300"/>',
  ],
  [
    ['Agentes de IA', 'AI agents'],
    [
      'Claude Code, Codex, Antigravity, conexões MCP, skills e plugins',
      'Claude Code, Codex, Antigravity, MCP connections, skills and plugins',
    ],
    '<path class="spin" d="M10 4c.800 5 2.500 7.200 7.500 8-5 .800-6.700 3-7.500 8-.800-5-2.500-7.200-7.500-8 5-.800 6.700-3 7.500-8z"/><path class="spin d2" d="M19 3c.300 2 1 2.700 3 3-2 .300-2.700 1-3 3-.300-2-1-2.700-3-3 2-.300 2.700-1 3-3z"/>',
  ],
  [
    ['Processo', 'Process'],
    [
      'Levantamento de requisitos, métodos ágeis, testes E2E',
      'Requirements gathering, agile methods, E2E testing',
    ],
    '<rect x="4" y="3.500" width="16" height="17.500" rx="2.500"/><path class="dr" pathLength="1" d="M7.500 9l1.500 1.500 3-3.200"/><path class="dr d2" pathLength="1" d="M7.500 15.500l1.500 1.500 3-3.200"/><path d="M14.500 9.500h2M14.500 16h2"/>',
  ],
];
const EN = {
  btm: 'Terminal Mode',
  n0: 'Home',
  n1: 'Projects',
  n2: 'About',
  n3: 'Contact',
  intro: 'I like building complete applications',
  t1: 'PROJECTS',
  draft: 'Projects marked as draft use placeholder text.',
  t2: 'ABOUT ME',
  a1: 'I have been coding since I was 13. I am now in the 4th semester of Software Engineering at IDP, after a technical high school course in IT.',
  a2: 'I like taking care of the whole project: gathering requirements, building the API and the interface, testing end to end and putting it online. I have done that alone, as a full-stack developer, and in a team, as Scrum Master.',
  a3: 'I also develop with AI agents and write skills and plugins for them. I speak native Portuguese and intermediate English.',
  t3: 'TECHNOLOGIES',
  t4: 'CONTACT',
  copy: 'Copy email',
  foot: 'Miguel Chagas Maciel, Brasília, Brazil',
};
const UI = {
  state: ['Estado', 'Status'],
  draftT: ['rascunho, texto provisório', 'draft, placeholder text'],
  role: ['Meu papel', 'My role'],
  stack: ['Tecnologias', 'Built with'],
  back: ['Voltar à lista', 'Back to the list'],
  next: ['Próximo projeto', 'Next project'],
  draft: ['rascunho', 'draft'],
  copy: ['Copiar e-mail', 'Copy email'],
  eu: ['Foto de Miguel. Ative para vê-lo falando', 'Photo of Miguel. Activate to see him talking'],
  copied: ['E-mail copiado', 'Email copied'],
  fail: ['Selecione o e-mail acima para copiar', 'Select the email above to copy it'],
  close: ['Fechar', 'Close'],
  eyes: ['Prepare seus olhos', 'Prepare your eyes'],
  modeL: [
    ['Usar modo claro', 'Use light mode'],
    ['Usar modo escuro', 'Use dark mode'],
  ],
};
