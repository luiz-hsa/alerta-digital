/**
 * Todo o conteúdo educativo do site fica neste arquivo.
 * Para corrigir um texto, basta editar aqui — as páginas leem destes dados.
 *
 * Observação: nomes de empresas, números e endereços dos exemplos de golpe são FICTÍCIOS
 * (os endereços terminam em ".example", um final reservado que não existe na internet).
 */

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export interface ScamSegment {
  text: string;
  /** Se existir, este trecho é um sinal de alerta clicável. */
  flag?: string;
}

export interface ScamFlag {
  id: string;
  label: string;
  why: string;
}

export interface ScamExample {
  channel: string;
  sender: string;
  segments: ScamSegment[];
  flags: ScamFlag[];
}

export interface Threat {
  slug: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  summary: string;
  howItWorks: string[];
  warningSigns: string[];
  protect: string[];
  ifHappened: string[];
  emergencyId: EmergencyId | null;
  example?: ScamExample;
  assistantQuestion: string;
}

export type EmergencyId =
  | 'pix'
  | 'senha-codigo'
  | 'conta-clonada'
  | 'link-app'
  | 'celular-roubado'
  | 'dados-vazados';

export interface EmergencySituation {
  id: EmergencyId;
  title: string;
  short: string;
  now: string[];
  next: string[];
  evidence: string[];
  warning?: string;
}

export interface HelpChannel {
  id: string;
  name: string;
  what: string;
  href?: string;
  linkLabel?: string;
  phone?: string;
}

export interface QuickTip {
  id: string;
  threatSlug: string;
  tip: string;
}

export interface GoldenRule {
  number: string;
  title: string;
  text: string;
}

export interface QuizScenario {
  id: string;
  channel: string;
  sender: string;
  context?: string;
  body: string;
  isScam: boolean;
  signals: string[];
  explanation: string;
  threatSlug: string;
}

export interface ChecklistItem {
  id: string;
  group: string;
  title: string;
  detail: string;
  /** 1 = fazer primeiro, 3 = importante, mas pode esperar. */
  priority: 1 | 2 | 3;
}

/* ------------------------------------------------------------------ */
/* Regras de ouro (página inicial)                                     */
/* ------------------------------------------------------------------ */

export const GOLDEN_RULES: GoldenRule[] = [
  {
    number: '1',
    title: 'Ninguém legítimo pede seu código ou sua senha',
    text: 'Banco, loja, operadora ou plataforma nunca pedem senha, código de verificação ou cartão por telefone, mensagem ou e-mail.',
  },
  {
    number: '2',
    title: 'Pressa é a arma do golpista',
    text: 'Prazo curto, ameaça de bloqueio e “última chance” existem para você não pensar. Pare, respire e verifique.',
  },
  {
    number: '3',
    title: 'Não clique: abra você mesmo',
    text: 'Em vez de tocar no link da mensagem, abra o aplicativo oficial ou digite o endereço do site no navegador.',
  },
  {
    number: '4',
    title: 'Confirme por outro caminho',
    text: 'Recebeu pedido de dinheiro de um parente ou aviso do banco? Ligue para o número que você já conhecia antes de agir.',
  },
  {
    number: '5',
    title: 'Ative a verificação em duas etapas',
    text: 'Com ela, mesmo que descubram sua senha, o invasor não consegue entrar sem o segundo código.',
  },
];

/* ------------------------------------------------------------------ */
/* Os 8 perigos                                                        */
/* ------------------------------------------------------------------ */

export const THREATS: Threat[] = [
  {
    slug: 'phishing',
    number: '01',
    title: 'Phishing: mensagens e links falsos',
    category: 'Mensagens',
    tagline: 'Uma mensagem que imita banco, loja ou órgão público para roubar seus dados.',
    summary:
      'Phishing é o envio de mensagens falsas — por SMS, e-mail, WhatsApp ou redes sociais — que parecem vir de um banco, loja, transportadora ou órgão público. O objetivo é fazer você clicar em um link, abrir um arquivo ou digitar senha, código ou dados de cartão em uma página falsa.',
    howItWorks: [
      'Você recebe um aviso urgente: compra não reconhecida, pacote retido, conta suspensa, dívida ou prêmio.',
      'A mensagem traz um link ou anexo e pede que você aja rápido, sem pensar.',
      'O link abre uma página igual à verdadeira, mas controlada pelo criminoso.',
      'Tudo o que você digita ali — senha, CPF, número do cartão, código recebido por SMS — vai direto para o golpista.',
      'Com os dados, ele acessa sua conta, faz compras ou transferências em seu nome.',
    ],
    warningSigns: [
      'Urgência ou ameaça: “sua conta será bloqueada hoje”.',
      'Link encurtado ou com endereço parecido, mas diferente, do site oficial.',
      'Pedido de senha, código de verificação, dados de cartão ou instalação de aplicativo.',
      'Erros de português, logotipo borrado ou remetente com e-mail estranho.',
      'Mensagem que você não esperava, de uma empresa com a qual você não tem relação.',
    ],
    protect: [
      'Não clique. Abra o aplicativo oficial ou digite você mesmo o endereço do site no navegador.',
      'Confirme o aviso por outro canal: o telefone do verso do cartão ou o site oficial da empresa.',
      'Ative a verificação em duas etapas nas contas importantes.',
      'Mantenha sistema e navegador atualizados e use o filtro de spam do e-mail.',
      'Na dúvida, não abra anexos nem links. Apague a mensagem e denuncie como spam ou phishing.',
    ],
    ifHappened: [
      'Troque imediatamente a senha da conta afetada e de outras que usem a mesma senha.',
      'Se digitou dados de cartão ou bancários, ligue para o banco agora, pelo número oficial.',
      'Ative a verificação em duas etapas e encerre sessões que você não reconhece.',
      'Guarde a mensagem como prova e registre boletim de ocorrência se houve prejuízo.',
    ],
    emergencyId: 'senha-codigo',
    example: {
      channel: 'SMS',
      sender: 'Via Rápida Entregas',
      segments: [
        { text: 'Via Rápida: ' },
        { text: 'seu pacote nº VR48201 está retido', flag: 'inesperado' },
        { text: ' por ' },
        { text: 'taxa de R$ 7,90', flag: 'valor-pequeno' },
        { text: '. ' },
        { text: 'Pague hoje', flag: 'pressa' },
        { text: ' em ' },
        { text: 'via-rapida-entrega.example/taxa', flag: 'link' },
        { text: ' ' },
        { text: 'ou ele será devolvido.', flag: 'pressa' },
      ],
      flags: [
        {
          id: 'inesperado',
          label: 'Aviso que você não esperava',
          why: 'Golpistas enviam o mesmo texto para milhares de números esperando que alguém realmente aguarde uma encomenda. Se você não comprou nada, ignore.',
        },
        {
          id: 'valor-pequeno',
          label: 'Cobrança pequena',
          why: 'O valor baixo faz a pessoa baixar a guarda. O objetivo real é capturar os dados do seu cartão na página falsa.',
        },
        {
          id: 'pressa',
          label: 'Pressa e ameaça',
          why: '“Hoje” e “será devolvido” criam urgência artificial. Empresas reais não cobram assim por SMS.',
        },
        {
          id: 'link',
          label: 'Link fora do site oficial',
          why: 'O endereço não é o da transportadora. Consulte o rastreio apenas no aplicativo ou no site que você digitar.',
        },
      ],
    },
    assistantQuestion: 'Como saber se um SMS ou link é golpe antes de clicar?',
  },
  {
    slug: 'golpes-financeiros',
    number: '02',
    title: 'Golpes financeiros: Pix, boleto e falsa central',
    category: 'Dinheiro',
    tagline: 'Falso parente, falsa central do banco, boleto adulterado e investimento milagroso.',
    summary:
      'São fraudes que buscam o seu dinheiro diretamente: falsa central do banco, falso parente pedindo Pix, boleto adulterado, falsa venda, investimento “garantido” e empréstimo com taxa antecipada. O golpista usa pressão emocional e pressa para que você pague antes de verificar.',
    howItWorks: [
      'O golpista descobre algum dado seu (por vazamentos ou redes sociais) ou escolhe vítimas ao acaso.',
      'Faz contato fingindo ser o banco, um familiar, uma loja, um funcionário ou um “consultor de investimentos”.',
      'Cria urgência ou uma promessa de lucro fácil para você agir sem checar.',
      'Pede um Pix, o pagamento de um boleto, uma “taxa de liberação” ou que você informe senha e código.',
      'Depois que o dinheiro sai, ele é movimentado rapidamente entre várias contas.',
    ],
    warningSigns: [
      'Pedido de Pix urgente vindo de um “número novo” de um parente.',
      'Ligação da “central de segurança” pedindo que você transfira dinheiro para uma “conta segura” ou instale um aplicativo.',
      'Promessa de lucro garantido ou empréstimo sem consulta que exige pagamento antecipado.',
      'Boleto cujo beneficiário não é a empresa com quem você negociou.',
      'Vendedor que recusa a plataforma de compra e exige pagamento “por fora”.',
    ],
    protect: [
      'Banco não pede transferência para “proteger sua conta” nem solicita senha ou código por telefone ou mensagem.',
      'Desligue e ligue de volta pelo número oficial do verso do cartão ou do aplicativo.',
      'Antes de pagar, confira o nome do favorecido que aparece na tela do aplicativo.',
      'Se um parente pedir dinheiro de um número novo, ligue para o número antigo ou faça uma chamada de vídeo.',
      'No aplicativo do banco, reduza o limite do Pix (principalmente o noturno) e ative alertas de transação.',
      'Desconfie de ganhos garantidos: investimento sério não promete lucro sem risco.',
    ],
    ifHappened: [
      'Ligue já para o banco, pelo número oficial, e peça a contestação do Pix (MED).',
      'Registre boletim de ocorrência e guarde comprovantes, conversas e dados do destinatário.',
      'Nunca pague “taxa” para recuperar o dinheiro: é um segundo golpe.',
    ],
    emergencyId: 'pix',
    example: {
      channel: 'WhatsApp',
      sender: 'Número desconhecido (foto de perfil do seu filho)',
      segments: [
        { text: 'Oi mãe, ' },
        { text: 'troquei de número', flag: 'numero-novo' },
        { text: ', salva esse. ' },
        { text: 'Estou com a conta bloqueada', flag: 'desculpa' },
        { text: ' e preciso pagar um boleto hoje. ' },
        { text: 'Faz um Pix de R$ 1.850 pra mim?', flag: 'pix' },
        { text: ' ' },
        { text: 'Depois te explico!', flag: 'evita-ligar' },
      ],
      flags: [
        {
          id: 'numero-novo',
          label: 'Número novo, foto conhecida',
          why: 'A foto pode ser copiada de uma rede social. Ligue para o número antigo do seu filho antes de qualquer coisa.',
        },
        {
          id: 'desculpa',
          label: 'Desculpa para não usar o próprio banco',
          why: 'É o motivo inventado para que o dinheiro saia da SUA conta, não da dele.',
        },
        {
          id: 'pix',
          label: 'Pix de valor alto, para hoje',
          why: 'Pedido de dinheiro com pressa e por mensagem é o padrão deste golpe. Confirme por ligação ou videochamada.',
        },
        {
          id: 'evita-ligar',
          label: '“Depois te explico”',
          why: 'O golpista evita ligação e vídeo porque a voz e o rosto o denunciariam.',
        },
      ],
    },
    assistantQuestion: 'Recebi um pedido de Pix de um parente por mensagem. Como confirmar se é golpe?',
  },
  {
    slug: 'senhas-e-verificacao',
    number: '03',
    title: 'Senhas fracas e verificação em duas etapas',
    category: 'Contas',
    tagline: 'A senha repetida em vários sites é a porta mais fácil de abrir.',
    summary:
      'Sua senha é a chave da sua vida digital. Senhas curtas, previsíveis ou repetidas em vários sites são o caminho mais fácil para invasores. A verificação em duas etapas adiciona uma segunda barreira: mesmo com a senha, o invasor não entra sem o segundo fator.',
    howItWorks: [
      'Um site sofre um vazamento e as senhas dos usuários ficam expostas.',
      'Criminosos testam o mesmo e-mail e senha em bancos, redes sociais e lojas.',
      'Se você reutilizou a senha, eles entram nas suas outras contas.',
      'Com acesso ao e-mail, redefinem as senhas de todo o resto.',
      'A conta é usada para aplicar golpes nos seus contatos ou é esvaziada.',
    ],
    warningSigns: [
      'Você usa a mesma senha em mais de um serviço.',
      'Sua senha tem nome, data de nascimento, “123456” ou o nome do time.',
      'Chegam alertas de login em local ou aparelho que você não reconhece.',
      'Você recebe um código de verificação sem ter tentado entrar.',
      'Você anota senhas em papel solto ou as envia por mensagem.',
    ],
    protect: [
      'Prefira frases longas (quatro palavras ou mais) a senhas curtas cheias de símbolos.',
      'Use uma senha diferente para cada conta; um gerenciador de senhas guarda todas por você.',
      'Ative a verificação em duas etapas, de preferência com aplicativo autenticador ou chave de segurança, e não só SMS.',
      'Proteja primeiro o e-mail principal e o aplicativo do banco: quem controla o e-mail controla o resto.',
      'Nunca informe códigos de verificação a ninguém, nem a “atendentes”.',
      'Guarde os códigos de recuperação em um lugar seguro, fora do computador.',
    ],
    ifHappened: [
      'Troque a senha e encerre todas as sessões abertas na conta.',
      'Troque também a senha de qualquer outro serviço em que usava a mesma.',
      'Ative a verificação em duas etapas e revise o e-mail e o telefone de recuperação cadastrados.',
    ],
    emergencyId: 'senha-codigo',
    assistantQuestion: 'Como criar uma senha forte e ativar a verificação em duas etapas?',
  },
  {
    slug: 'virus-e-aplicativos-falsos',
    number: '04',
    title: 'Vírus, malware e aplicativos falsos',
    category: 'Aparelhos',
    tagline: 'Programas que espionam, roubam códigos e sequestram arquivos.',
    summary:
      'Malware é qualquer programa criado para causar dano: roubar dados, espionar a tela, sequestrar arquivos (ransomware) ou controlar o aparelho. Chega por aplicativos falsos, programas “piratas”, anexos e links, e muitas vezes pede permissões que o aplicativo não precisaria ter.',
    howItWorks: [
      'Você baixa um aplicativo, jogo, “versão grátis” de programa pago ou arquivo enviado por mensagem.',
      'O programa pede permissões amplas, como acessibilidade, leitura de SMS ou sobreposição de telas.',
      'Em segundo plano, registra o que você digita, copia códigos recebidos ou mostra telas falsas sobre o aplicativo do banco.',
      'Pode também bloquear seus arquivos e exigir pagamento para devolvê-los (ransomware).',
    ],
    warningSigns: [
      'Aplicativo fora da loja oficial ou arquivo .apk recebido por mensagem.',
      'Pedido de permissão de “acessibilidade” ou de administrador do aparelho sem motivo claro.',
      'Celular lento, bateria acabando rápido, anúncios aparecendo fora do aplicativo.',
      'Programa “crackeado” ou “versão desbloqueada” de software pago.',
      'Aplicativo com poucas avaliações, nome parecido com um conhecido ou desenvolvedor desconhecido.',
    ],
    protect: [
      'Instale aplicativos somente pelas lojas oficiais e confira desenvolvedor, avaliações e permissões.',
      'Nunca instale arquivos recebidos por mensagem ou link (.apk, .exe, .zip de origem desconhecida).',
      'Mantenha sistema, navegador e aplicativos atualizados.',
      'Use a proteção nativa ou um antivírus confiável (como o Google Play Protect ou o Windows Security) e mantenha-a ativa.',
      'Faça cópias de segurança dos arquivos importantes, guardadas fora do computador.',
      'Negue permissões de que o aplicativo não precisa: uma lanterna não precisa ler seus SMS.',
    ],
    ifHappened: [
      'Desconecte o aparelho da internet (modo avião) e desinstale o aplicativo suspeito.',
      'De outro aparelho limpo, troque suas senhas e avise o banco.',
      'Se o problema continuar, restaure o aparelho de fábrica depois de salvar fotos e contatos.',
    ],
    emergencyId: 'link-app',
    assistantQuestion: 'Como saber se um aplicativo é falso ou perigoso antes de instalar?',
  },
  {
    slug: 'privacidade-e-lgpd',
    number: '05',
    title: 'Privacidade e proteção de dados pessoais',
    category: 'Dados',
    tagline: 'Seus dados valem dinheiro: golpistas os usam para parecer convincentes.',
    summary:
      'Seus dados — nome, CPF, endereço, fotos, localização, hábitos — têm valor. Golpistas os usam para parecer convincentes (por exemplo, falar seu nome completo e o banco onde você tem conta) e empresas podem coletar mais do que precisam. A LGPD (Lei Geral de Proteção de Dados) garante a você direitos sobre as informações que empresas e órgãos guardam sobre você.',
    howItWorks: [
      'Dados vazam de empresas, são coletados por aplicativos ou ficam públicos em redes sociais.',
      'Essas informações são cruzadas e vendidas ou usadas para montar um perfil detalhado seu.',
      'O golpista liga ou escreve já sabendo seu nome, endereço ou uma compra recente, o que gera uma confiança falsa.',
      'Documentos e selfies podem ser usados para abrir contas, pedir crédito ou criar perfis em seu nome.',
    ],
    warningSigns: [
      'Cadastros que pedem mais dados do que o necessário.',
      'Perfis públicos mostrando endereço, rotina, documentos, cartão de embarque ou crianças com a escola identificada.',
      'Ligações de pessoas que “já sabem” dados seus.',
      'Cobranças ou avisos de serviços que você nunca contratou.',
      'Aceitar termos sem ler e dar a aplicativos acesso a contatos, fotos e localização.',
    ],
    protect: [
      'Compartilhe o mínimo necessário e pergunte para que o dado será usado.',
      'Revise a privacidade das redes sociais: perfil fechado, sem endereço e sem fotos de documentos ou cartões.',
      'Revise as permissões de localização, câmera, microfone e contatos em cada aplicativo.',
      'Se precisar enviar foto de documento, escreva sobre a imagem a finalidade (por exemplo, “somente para cadastro na empresa X”).',
      'Consulte o Registrato, do Banco Central, para ver contas e relacionamentos financeiros em seu nome.',
      'Pela LGPD você pode pedir à empresa acesso, correção e exclusão dos seus dados. Se ela não responder, é possível reclamar à ANPD.',
    ],
    ifHappened: [
      'Peça a exclusão ou correção dos dados no canal de privacidade da empresa.',
      'Se não for atendido, registre reclamação na ANPD.',
      'Se usaram seus documentos para abrir contas ou pedir crédito, registre boletim de ocorrência e conteste junto às empresas.',
    ],
    emergencyId: 'dados-vazados',
    assistantQuestion: 'Quais são meus direitos pela LGPD e como pedir a exclusão dos meus dados?',
  },
  {
    slug: 'wifi-publico',
    number: '06',
    title: 'Wi-Fi público e redes abertas',
    category: 'Redes',
    tagline: 'A rede gratuita do aeroporto pode ser uma armadilha com nome igual ao verdadeiro.',
    summary:
      'Redes abertas de aeroportos, cafés, shoppings e hotéis podem ser imitadas por criminosos (o chamado “Wi-Fi gêmeo”) ou ser monitoradas. Em uma rede insegura, você pode ser levado a páginas falsas e ter dados capturados.',
    howItWorks: [
      'O golpista cria uma rede com nome igual ou parecido ao do estabelecimento.',
      'Você se conecta achando que é a rede legítima.',
      'Todo o tráfego passa pelo equipamento dele, que pode redirecionar você a páginas falsas de login.',
      'O que você digitar nessas páginas — senhas, CPF, cartão — vai para o criminoso.',
    ],
    warningSigns: [
      'Várias redes com nomes quase idênticos.',
      'Rede sem senha que pede e-mail, CPF ou cartão para liberar o acesso.',
      'Janela de “login” que pede a senha de redes sociais ou do banco para liberar a internet.',
      'Avisos do navegador de “site não seguro” ou de certificado inválido.',
      'O aparelho conecta sozinho a redes abertas, sem você escolher.',
    ],
    protect: [
      'Pergunte ao estabelecimento o nome exato da rede e a senha.',
      'Evite acessar banco e fazer compras em rede pública; use os dados móveis (4G ou 5G).',
      'Nunca digite a senha do banco ou das redes sociais em uma página de cadastro do Wi-Fi.',
      'Desative a conexão automática a redes abertas e o compartilhamento de arquivos.',
      'Confira o endereço do site e o cadeado (https) e mantenha o sistema atualizado.',
      'Se precisar usar rede aberta, uma VPN de empresa conhecida ajuda, mas não substitui os outros cuidados.',
    ],
    ifHappened: [
      'Desconecte e “esqueça” a rede no aparelho.',
      'Troque as senhas digitadas durante a conexão e revise os acessos às suas contas.',
      'Se chegou a acessar o banco, avise a instituição.',
    ],
    emergencyId: 'senha-codigo',
    assistantQuestion: 'É seguro usar o Wi-Fi público para acessar o banco? O que devo evitar?',
  },
  {
    slug: 'contas-clonadas-e-ia',
    number: '07',
    title: 'Perfis falsos, contas clonadas e golpes com IA',
    category: 'Redes sociais',
    tagline: 'O “amigo” que pede dinheiro pode ser um criminoso, ou uma voz imitada por IA.',
    summary:
      'Criminosos clonam o WhatsApp ou invadem redes sociais e pedem dinheiro em nome de quem você conhece. Também criam perfis falsos e já usam inteligência artificial para imitar voz, rosto e jeito de escrever de pessoas reais (deepfake), o que torna o pedido muito convincente.',
    howItWorks: [
      'O golpista engana a vítima para obter o código de verificação do WhatsApp (por exemplo, dizendo que o enviou “por engano”) ou invade a conta com uma senha vazada.',
      'Assume a conta e envia mensagens para os contatos pedindo dinheiro ou códigos.',
      'Em outras variações, copia fotos e nome de uma pessoa e cria um perfil falso.',
      'Com poucos segundos de áudio ou vídeo públicos, é possível simular a voz ou o rosto da pessoa em um pedido de ajuda.',
    ],
    warningSigns: [
      'Pessoa conhecida pedindo dinheiro com pressa ou dizendo que está com número novo.',
      'Mensagem do tipo “mandei um código por engano, pode me passar?”.',
      'Pedido de ajuda por áudio ou vídeo, mas a pessoa evita ligação normal ou não responde a uma pergunta que só ela saberia.',
      'Perfil novo, com poucas publicações, que pede dinheiro ou manda links.',
      'Vídeo de famoso ou autoridade prometendo investimento ou prêmio.',
    ],
    protect: [
      'Nunca passe o código de verificação recebido por SMS ou aplicativo, para ninguém.',
      'Ative a confirmação em duas etapas do WhatsApp e das redes sociais.',
      'Combine com a família uma “palavra-código” para confirmar pedidos urgentes de ajuda.',
      'Confirme pedidos de dinheiro por ligação ou videochamada ao vivo, no número que você já conhecia.',
      'Desconfie de áudios e vídeos que pedem dinheiro: observe voz sem emoção, lábios fora de sincronia e fundo estranho.',
      'Deixe seus perfis privados e evite expor muitos áudios e vídeos publicamente.',
    ],
    ifHappened: [
      'Recupere a conta pelo recurso oficial do aplicativo e avise seus contatos por outro canal.',
      'Ative a verificação em duas etapas e troque a senha do e-mail vinculado.',
      'Denuncie o perfil na plataforma e registre boletim de ocorrência se houve prejuízo.',
    ],
    emergencyId: 'conta-clonada',
    example: {
      channel: 'WhatsApp',
      sender: 'Amiga do seu contato (conta clonada)',
      segments: [
        { text: 'Oi! ' },
        { text: 'Mandei um código de 6 dígitos pro seu número sem querer.', flag: 'engano' },
        { text: ' ' },
        { text: 'Pode me passar rapidinho?', flag: 'pedido' },
        { text: ' ' },
        { text: 'Preciso entrar na minha conta, é urgente!', flag: 'pressa' },
      ],
      flags: [
        {
          id: 'engano',
          label: '“Mandei por engano”',
          why: 'O código chegou ao seu celular porque o golpista tentou entrar em UMA conta sua. Ele inventa a desculpa do engano para você entregá-lo.',
        },
        {
          id: 'pedido',
          label: 'Pedido do código',
          why: 'O código é a chave da sua conta. Quem o pede quer entrar nela. Nunca o compartilhe, nem com conhecidos.',
        },
        {
          id: 'pressa',
          label: 'Urgência',
          why: 'A pressa evita que você pare para ligar e confirmar com a pessoa de verdade.',
        },
      ],
    },
    assistantQuestion: 'Como saber se um áudio ou vídeo pedindo dinheiro foi feito por inteligência artificial?',
  },
  {
    slug: 'criancas-e-adolescentes',
    number: '08',
    title: 'Crianças e adolescentes na internet',
    category: 'Família',
    tagline: 'Cyberbullying, contatos de estranhos e golpes em jogos exigem conversa e atenção.',
    summary:
      'Crianças e adolescentes passam muito tempo online e podem se expor a cyberbullying, conteúdos impróprios, golpes em jogos e conversas com adultos mal-intencionados que se passam por jovens. O diálogo e a presença dos responsáveis são a proteção mais eficaz.',
    howItWorks: [
      'Um adulto mal-intencionado cria um perfil falso de criança ou jovem em jogos, redes sociais e chats.',
      'Constrói vínculo, elogia, oferece presentes e pede segredo.',
      'Tenta levar a conversa para aplicativos privados e obter fotos ou informações pessoais.',
      'Depois pode ameaçar expor o que recebeu para conseguir mais. Em jogos, também há golpes de troca de itens e “skins”.',
    ],
    warningSigns: [
      'A criança esconde a tela, apaga conversas ou muda de humor depois de usar o celular.',
      'Ganha presentes, créditos de jogo ou dinheiro de alguém desconhecido.',
      'Fala com um “amigo” que nunca viu pessoalmente e que pede segredo.',
      'Sofre ofensas, exposição de fotos ou exclusão de grupos (cyberbullying).',
      'Recebe pedido de fotos íntimas ou convite para mudar de aplicativo.',
    ],
    protect: [
      'Converse sem julgar e combine regras claras de uso, adequadas à idade.',
      'Use controles parentais e perfis privados; mantenha aparelhos em áreas comuns da casa enquanto forem menores.',
      'Ensine a nunca compartilhar endereço, escola, rotina ou fotos íntimas, e que podem contar a um adulto sem medo de castigo.',
      'Ative restrições de compra em jogos e lojas de aplicativos.',
      'Conheça os jogos e as redes que seus filhos usam e com quem conversam.',
      'Ensine a bloquear, denunciar e guardar prints de qualquer abordagem estranha.',
    ],
    ifHappened: [
      'Acolha a criança: ela não é culpada. Não apague as conversas; guarde prints e dados do perfil.',
      'Não confronte o agressor. Denuncie ao Disque 100 e à SaferNet Brasil, e chame a polícia (190) se houver risco imediato.',
      'Se houve vazamento de imagens, peça a remoção à plataforma e procure a delegacia.',
    ],
    emergencyId: null,
    assistantQuestion: 'Como conversar com meu filho sobre os perigos da internet sem assustá-lo?',
  },
];

/* ------------------------------------------------------------------ */
/* Dicas rápidas                                                       */
/* ------------------------------------------------------------------ */

export const QUICK_TIPS: QuickTip[] = [
  { id: 'tip-1', threatSlug: 'phishing', tip: 'Recebeu um link por SMS? Não toque. Abra o aplicativo da empresa ou digite o endereço no navegador.' },
  { id: 'tip-2', threatSlug: 'phishing', tip: 'Passe o dedo ou o mouse sobre o link: se o endereço não for o da empresa, é golpe.' },
  { id: 'tip-3', threatSlug: 'golpes-financeiros', tip: 'Antes de confirmar um Pix, leia o nome do favorecido na tela. Se não for quem você espera, cancele.' },
  { id: 'tip-4', threatSlug: 'golpes-financeiros', tip: 'Banco não liga pedindo para você transferir dinheiro. Desligue e ligue para o número do cartão.' },
  { id: 'tip-5', threatSlug: 'senhas-e-verificacao', tip: 'Uma frase longa, como “cafe-azul-bicicleta-nuvem”, é mais forte e mais fácil de lembrar do que “Jo@o123!”.' },
  { id: 'tip-6', threatSlug: 'senhas-e-verificacao', tip: 'Ative a verificação em duas etapas primeiro no e-mail: ele recupera todas as outras contas.' },
  { id: 'tip-7', threatSlug: 'virus-e-aplicativos-falsos', tip: 'Só instale aplicativos pela loja oficial e desconfie de qualquer arquivo .apk recebido por mensagem.' },
  { id: 'tip-8', threatSlug: 'privacidade-e-lgpd', tip: 'Não poste foto de passagem, cartão, documento ou fachada da casa. Parecem inofensivos, mas ajudam golpistas.' },
  { id: 'tip-9', threatSlug: 'wifi-publico', tip: 'Em rede aberta, evite banco e compras. Use os dados móveis para o que é sensível.' },
  { id: 'tip-10', threatSlug: 'contas-clonadas-e-ia', tip: 'Combine uma palavra-código com a família. Ela confirma pedidos urgentes de ajuda, mesmo com voz idêntica.' },
  { id: 'tip-11', threatSlug: 'contas-clonadas-e-ia', tip: 'O código de 6 dígitos do WhatsApp é só seu. Ninguém tem motivo legítimo para pedi-lo.' },
  { id: 'tip-12', threatSlug: 'criancas-e-adolescentes', tip: 'Diga aos jovens: se algo na internet deixar você desconfortável, pode contar sem medo de castigo.' },
];

/* ------------------------------------------------------------------ */
/* Emergência: “caí em um golpe”                                       */
/* ------------------------------------------------------------------ */

export const EMERGENCY_SITUATIONS: EmergencySituation[] = [
  {
    id: 'pix',
    title: 'Fiz um Pix ou transferência para um golpista',
    short: 'Pix, TED, boleto ou pagamento enviado a quem não devia.',
    now: [
      'Ligue agora para o seu banco pelo número oficial (verso do cartão ou aplicativo) e diga que foi vítima de golpe.',
      'Peça a abertura do MED, o Mecanismo Especial de Devolução do Pix. Quanto mais rápido, maior a chance de ainda haver dinheiro na conta do golpista.',
      'Se informou senha, código ou dados do cartão, peça também o bloqueio do cartão e do aplicativo, e troque as senhas.',
    ],
    next: [
      'Registre boletim de ocorrência na delegacia eletrônica do seu estado ou em uma delegacia.',
      'Denuncie o perfil, anúncio ou número usado no golpe na própria plataforma.',
      'Avise parentes e amigos, se o golpista usou o nome de alguém conhecido.',
      'Acompanhe o pedido de devolução no aplicativo do banco e guarde o número de protocolo.',
    ],
    evidence: [
      'Comprovante da transferência e dados da conta ou chave que recebeu.',
      'Prints das conversas, do anúncio e do perfil (com data e horário).',
      'Número de telefone, e-mail ou link usado pelo golpista.',
    ],
    warning:
      'O pedido do MED deve ser feito até 80 dias depois da transação, mas a devolução depende de haver dinheiro disponível nas contas envolvidas e pode ser total ou parcial. Desconfie de quem oferece “recuperar seu dinheiro” cobrando antes: é um segundo golpe.',
  },
  {
    id: 'senha-codigo',
    title: 'Passei senha, código ou dados do cartão',
    short: 'Digitei dados em página falsa ou informei por telefone ou mensagem.',
    now: [
      'Troque agora a senha da conta afetada, de preferência usando outro aparelho, e encerre todas as sessões abertas.',
      'Se envolver banco ou cartão, ligue para a instituição pelo número oficial e peça bloqueio e revisão das últimas transações.',
      'Troque também a senha de qualquer outro serviço que usasse a mesma.',
    ],
    next: [
      'Ative a verificação em duas etapas na conta afetada e no e-mail principal.',
      'Revise e-mail e telefone de recuperação cadastrados: o invasor pode tê-los trocado.',
      'Verifique os aparelhos conectados à conta e remova os que você não reconhece.',
      'Fique atento a ligações ou mensagens nos próximos dias: golpistas costumam voltar a procurar a vítima.',
    ],
    evidence: [
      'Print da mensagem ou página falsa e o endereço do link.',
      'Horário aproximado em que você informou os dados.',
      'Alertas de acesso ou compras recebidos por e-mail ou SMS.',
    ],
  },
  {
    id: 'conta-clonada',
    title: 'Minha conta (WhatsApp ou rede social) foi clonada ou invadida',
    short: 'Estão pedindo dinheiro em meu nome ou perdi o acesso.',
    now: [
      'Tente recuperar a conta pelo recurso oficial do aplicativo. No WhatsApp, instale o aplicativo e cadastre seu número de novo: o código chega por SMS ou ligação e desconecta o invasor.',
      'Avise familiares e amigos por outro canal (ligação, outra rede) para que não façam Pix nem passem códigos.',
      'Se o golpista pediu dinheiro em seu nome, peça que as pessoas que pagaram acionem o banco imediatamente.',
    ],
    next: [
      'Ative a verificação em duas etapas do WhatsApp e das redes sociais.',
      'Troque a senha do e-mail vinculado e das redes, e encerre sessões desconhecidas.',
      'Denuncie a conta clonada ou o perfil falso pelo suporte da plataforma.',
      'Registre boletim de ocorrência, principalmente se houve prejuízo financeiro.',
    ],
    evidence: [
      'Prints das mensagens enviadas pelo golpista aos seus contatos.',
      'Relatos dos contatos que receberam os pedidos.',
      'Comprovantes de quem chegou a transferir dinheiro.',
    ],
  },
  {
    id: 'link-app',
    title: 'Cliquei em um link suspeito ou instalei um aplicativo estranho',
    short: 'O celular ou computador pode ter sido infectado.',
    now: [
      'Desconecte da internet (modo avião ou desligue o Wi-Fi) para interromper o envio de dados.',
      'Desinstale o aplicativo suspeito. Se ele resistir, entre em Configurações e retire as permissões de administrador e de acessibilidade antes.',
      'Não use aplicativos de banco nesse aparelho até ele ser verificado.',
    ],
    next: [
      'De outro aparelho seguro, troque as senhas do e-mail, banco e redes sociais.',
      'Execute a verificação de segurança do sistema (Google Play Protect ou Windows Security).',
      'Se a suspeita continuar, restaure o aparelho de fábrica depois de salvar fotos e contatos.',
      'Avise o banco se chegou a abrir o aplicativo financeiro com o aparelho infectado.',
    ],
    evidence: [
      'Nome do aplicativo e de onde ele veio.',
      'Link ou mensagem que levou à instalação.',
      'Movimentações ou acessos estranhos nas suas contas.',
    ],
  },
  {
    id: 'celular-roubado',
    title: 'Meu celular foi roubado ou perdido',
    short: 'Preciso bloquear o aparelho, a linha e os aplicativos financeiros.',
    now: [
      'Ligue para a operadora e bloqueie o chip (a linha), para impedir que recebam seus códigos por SMS.',
      'Se já cadastrou o aparelho no Celular Seguro, acione o alerta pelo aplicativo ou site; o bloqueio é solicitado aos parceiros (operadoras, bancos).',
      'Ligue para o banco pelo número oficial e peça bloqueio de cartões e dos aplicativos nesse aparelho.',
      'Use “Encontre meu dispositivo” (Android) ou “Buscar” (iPhone), de outro aparelho, para bloquear ou apagar o celular.',
    ],
    next: [
      'Registre boletim de ocorrência e guarde o número do IMEI, que está na caixa ou na nota do aparelho.',
      'Troque as senhas do e-mail, das redes sociais e dos aplicativos que estavam abertos no celular.',
      'Reinstale o WhatsApp em um novo chip para sair do aparelho roubado.',
      'Se ainda não tem o Celular Seguro, cadastre o novo aparelho depois, para ter proteção futura.',
    ],
    evidence: [
      'Número do boletim de ocorrência.',
      'IMEI do aparelho e número da linha.',
      'Protocolos de atendimento da operadora e do banco.',
    ],
    warning:
      'O Celular Seguro exige cadastro prévio do aparelho e uma conta gov.br de nível bronze, prata ou ouro. Quem ainda não tem pode usar os outros passos acima.',
  },
  {
    id: 'dados-vazados',
    title: 'Meus dados vazaram ou usaram meu nome (CPF)',
    short: 'Há contas, empréstimos ou cobranças que não reconheço.',
    now: [
      'Registre boletim de ocorrência por uso indevido dos seus documentos.',
      'Consulte o Registrato, do Banco Central, para ver contas, cartões e empréstimos em seu nome.',
      'Entre em contato com cada empresa e conteste formalmente a dívida ou o contrato que você não fez, guardando os protocolos.',
    ],
    next: [
      'Troque senhas e ative a verificação em duas etapas nas contas importantes.',
      'Confira seus dados em serviços de consulta de crédito e fique atento a novas cobranças.',
      'Para saber se seu e-mail apareceu em vazamentos conhecidos, use um serviço confiável como o Have I Been Pwned.',
      'Se a empresa não corrigir ou apagar seus dados, registre reclamação na ANPD e no Procon.',
    ],
    evidence: [
      'Boletim de ocorrência e protocolos de contestação.',
      'Cópia das cobranças ou contratos que você não reconhece.',
      'Prints do Registrato e de consultas de crédito.',
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Canais oficiais de ajuda e denúncia                                 */
/* ------------------------------------------------------------------ */

export const HELP_CHANNELS: HelpChannel[] = [
  {
    id: 'pm',
    name: 'Polícia Militar',
    what: 'Emergências e risco imediato à vida ou à integridade de alguém.',
    phone: '190',
  },
  {
    id: 'banco',
    name: 'Seu banco (número oficial)',
    what: 'Bloqueio de cartão e aplicativo, e contestação de Pix (MED). Use sempre o telefone do verso do cartão ou do aplicativo.',
  },
  {
    id: 'delegacia',
    name: 'Delegacia eletrônica do seu estado',
    what: 'Boletim de ocorrência de golpes, fraudes e crimes digitais. Pesquise “delegacia eletrônica” + o nome do seu estado.',
  },
  {
    id: 'disque100',
    name: 'Disque 100 (Direitos Humanos)',
    what: 'Denúncias de violações de direitos, inclusive contra crianças e adolescentes.',
    phone: '100',
  },
  {
    id: 'safernet',
    name: 'SaferNet Brasil',
    what: 'Organização que recebe denúncias de crimes na internet e mantém um canal de ajuda para vítimas.',
    href: 'https://www.safernet.org.br',
    linkLabel: 'safernet.org.br',
  },
  {
    id: 'canal-ajuda',
    name: 'Canal de Ajuda da SaferNet',
    what: 'Conversa online gratuita e sigilosa para orientação em casos como cyberbullying e extorsão com imagens.',
    href: 'https://canaldeajuda.org.br',
    linkLabel: 'canaldeajuda.org.br',
  },
  {
    id: 'certbr',
    name: 'CERT.br — Cartilha de Segurança',
    what: 'Guia completo, gratuito e atualizado, sobre segurança na internet, mantido pelo Núcleo de Informação e Coordenação do Ponto BR.',
    href: 'https://cartilha.cert.br',
    linkLabel: 'cartilha.cert.br',
  },
  {
    id: 'celular-seguro',
    name: 'Celular Seguro (Governo Federal)',
    what: 'Permite alertar sobre roubo, furto ou perda do celular e pedir bloqueio da linha, do aparelho e de acessos. Exige cadastro prévio do aparelho e conta gov.br.',
    href: 'https://celularseguro.mj.gov.br',
    linkLabel: 'celularseguro.mj.gov.br',
  },
  {
    id: 'registrato',
    name: 'Registrato (Banco Central)',
    what: 'Mostra contas, cartões e empréstimos registrados no seu CPF. Útil para descobrir uso indevido dos seus dados.',
    href: 'https://www.bcb.gov.br/meubc/registrato',
    linkLabel: 'bcb.gov.br/meubc/registrato',
  },
  {
    id: 'anpd',
    name: 'ANPD',
    what: 'Autoridade Nacional de Proteção de Dados. Recebe reclamações sobre tratamento de dados pessoais (LGPD) quando a empresa não resolve.',
    href: 'https://www.gov.br/anpd',
    linkLabel: 'gov.br/anpd',
  },
  {
    id: 'consumidor',
    name: 'Procon e consumidor.gov.br',
    what: 'Reclamações contra empresas por cobranças indevidas, fraudes em compras e falhas de serviço.',
    href: 'https://www.consumidor.gov.br',
    linkLabel: 'consumidor.gov.br',
  },
];

/* ------------------------------------------------------------------ */
/* Teste: golpe ou legítimo?                                           */
/* ------------------------------------------------------------------ */

export const QUIZ_SCENARIOS: QuizScenario[] = [
  {
    id: 'sms-banco',
    channel: 'SMS',
    sender: 'Banco Horizonte',
    body: 'Banco Horizonte: compra de R$ 3.480,00 no cartão final 7731 foi BLOQUEADA. Se não reconhece, cancele agora em horizonte-cancelamento.example/ref/8812. Prazo: 30 minutos.',
    isScam: true,
    signals: ['Prazo curto para agir', 'Link para “cancelar” fora do aplicativo', 'Valor alto para gerar susto'],
    explanation:
      'É phishing. O banco real não pede que você “cancele” uma compra por um link em SMS, e o prazo de 30 minutos serve para você não conferir. Abra o aplicativo oficial para ver se há mesmo alguma compra.',
    threatSlug: 'phishing',
  },
  {
    id: 'whatsapp-filho',
    channel: 'WhatsApp',
    sender: 'Número desconhecido (foto do seu filho)',
    body: 'Oi mãe, troquei de celular, salva esse número. Estou com a conta bloqueada e preciso pagar um boleto hoje. Faz um Pix de R$ 1.850 pra mim? Depois te explico, tô correndo!',
    isScam: true,
    signals: ['Número novo com foto conhecida', 'Desculpa para não usar o próprio banco', 'Pix urgente e “depois te explico”'],
    explanation:
      'É o golpe do falso parente. Antes de qualquer Pix, ligue para o número antigo ou faça uma chamada de vídeo. Se for mesmo seu filho, ele atende.',
    threatSlug: 'golpes-financeiros',
  },
  {
    id: 'sms-codigo-legitimo',
    channel: 'SMS',
    sender: 'Loja Colibri',
    context: 'Você acabou de tentar entrar no aplicativo da Loja Colibri e escolheu receber um código por SMS.',
    body: 'Loja Colibri: seu código de verificação é 482913. Não compartilhe este código com ninguém.',
    isScam: false,
    signals: ['Você mesmo pediu o código', 'Não traz link', 'Não pede nada além de você digitar no aplicativo'],
    explanation:
      'É legítimo, porque você acabou de solicitar. A regra de ouro continua valendo: esse código só deve ser digitado por você, no aplicativo. Se chegasse sem você ter tentado entrar, seria sinal de que alguém está tentando acessar sua conta.',
    threatSlug: 'senhas-e-verificacao',
  },
  {
    id: 'ligacao-central',
    channel: 'Ligação',
    sender: 'Central de Segurança do banco',
    body: 'Detectamos que sua conta está sendo invadida neste momento. Para proteger seu dinheiro, transfira o saldo para uma conta segura que vou informar, ou instale o aplicativo de proteção cujo link vou enviar.',
    isScam: true,
    signals: ['Pede transferência “para proteger”', 'Pede instalação de aplicativo por link', 'Cria pânico e pressa'],
    explanation:
      'É a falsa central de segurança. Banco nunca pede que você transfira o próprio dinheiro para “proteger” a conta. Desligue e ligue de volta pelo número do verso do cartão.',
    threatSlug: 'golpes-financeiros',
  },
  {
    id: 'email-pedido-legitimo',
    channel: 'E-mail',
    sender: 'Atendimento Loja Colibri',
    context: 'Você fez uma compra no site da Loja Colibri ontem e conhece o número do pedido.',
    body: 'Olá! Seu pedido nº 20931 foi enviado. Acompanhe a entrega pelo painel “Meus pedidos” no aplicativo ou site da loja. Não pedimos senha nem dados de cartão por e-mail.',
    isScam: false,
    signals: ['Você realmente comprou', 'Não pede dados nem pagamento', 'Orienta usar o aplicativo ou site da loja'],
    explanation:
      'É legítimo: a mensagem era esperada, bate com uma compra que você fez e não pede nenhuma informação. Mesmo assim, o caminho mais seguro é acompanhar pelo aplicativo, não por links recebidos.',
    threatSlug: 'phishing',
  },
  {
    id: 'vaga-falsa',
    channel: 'Anúncio',
    sender: 'Trabalhe em casa',
    body: 'Ganhe R$ 800 POR DIA curtindo vídeos e avaliando produtos. Sem experiência! Vagas limitadas. Pague só a taxa de cadastro de R$ 49 para liberar seu acesso.',
    isScam: true,
    signals: ['Ganho alto por tarefa simples', 'Cobra para liberar o trabalho', '“Vagas limitadas”'],
    explanation:
      'É golpe de falsa vaga. Emprego de verdade não cobra para você começar. A “taxa de cadastro” é o dinheiro que o golpista quer, e muitos pedem mais depois.',
    threatSlug: 'golpes-financeiros',
  },
  {
    id: 'sorteio-whatsapp',
    channel: 'WhatsApp',
    sender: 'Sorteio Supermercado',
    body: 'PARABÉNS! Você ganhou um vale-compras de R$ 1.000. Para receber, responda a pesquisa, compartilhe com 10 grupos e depois informe seu CPF e o código que chegará por SMS.',
    isScam: true,
    signals: ['Prêmio de sorteio que você não disputou', 'Pede que você divulgue em grupos', 'Pede o código recebido por SMS'],
    explanation:
      'É golpe de falso prêmio. O pedido do código por SMS é para clonar sua conta, e o “compartilhe com 10 grupos” espalha o golpe. Ninguém ganha um prêmio de sorteio em que não se inscreveu.',
    threatSlug: 'contas-clonadas-e-ia',
  },
  {
    id: 'app-banco-legitimo',
    channel: 'Notificação',
    sender: 'Aplicativo do seu banco',
    context: 'A notificação apareceu direto do aplicativo do banco (instalado pela loja oficial), logo depois de você trocar de celular.',
    body: 'Novo acesso à sua conta de outro aparelho. Foi você? Abra o aplicativo para confirmar ou bloquear.',
    isScam: false,
    signals: ['Vem do aplicativo oficial já instalado', 'Combina com o que você acabou de fazer', 'Manda você abrir o aplicativo, sem link nem pedido de senha'],
    explanation:
      'É legítimo: o alerta vem do aplicativo oficial, bate com a troca de celular e orienta você a abrir o próprio app. Se você NÃO tivesse trocado de aparelho, o certo seria bloquear o acesso e ligar para o banco.',
    threatSlug: 'senhas-e-verificacao',
  },
];

/* ------------------------------------------------------------------ */
/* Checklist: Meu plano de segurança                                   */
/* ------------------------------------------------------------------ */

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Contas e senhas
  {
    id: '2fa-email',
    group: 'Contas e senhas',
    title: 'Verificação em duas etapas no e-mail principal',
    detail: 'Quem controla seu e-mail consegue redefinir a senha de todo o resto. Ative a verificação em duas etapas nele primeiro.',
    priority: 1,
  },
  {
    id: '2fa-apps',
    group: 'Contas e senhas',
    title: 'Verificação em duas etapas no WhatsApp, redes sociais e banco',
    detail: 'No WhatsApp, é a “Confirmação em duas etapas”, um PIN seu. Nas redes sociais, ative em Segurança da conta.',
    priority: 1,
  },
  {
    id: 'senha-unica',
    group: 'Contas e senhas',
    title: 'Uma senha diferente para cada conta importante',
    detail: 'Se um site vaza sua senha, as outras contas continuam protegidas. Comece por e-mail, banco e redes sociais.',
    priority: 1,
  },
  {
    id: 'gerenciador',
    group: 'Contas e senhas',
    title: 'Usar um gerenciador de senhas',
    detail: 'Ele cria e guarda senhas longas e únicas. Você só precisa lembrar de uma frase-chave forte.',
    priority: 2,
  },
  {
    id: 'codigos-recuperacao',
    group: 'Contas e senhas',
    title: 'Guardar os códigos de recuperação em local seguro',
    detail: 'Anote-os fora do computador. Eles salvam sua conta se você perder o celular.',
    priority: 3,
  },
  // Dinheiro e golpes
  {
    id: 'nao-clicar',
    group: 'Dinheiro e golpes',
    title: 'Não clicar em links de mensagens: abrir o aplicativo ou digitar o site',
    detail: 'Vale para SMS, e-mail e WhatsApp, mesmo quando a mensagem parece vir de alguém conhecido.',
    priority: 1,
  },
  {
    id: 'ligar-de-volta',
    group: 'Dinheiro e golpes',
    title: 'Nunca resolver “problema do banco” em uma ligação que recebi',
    detail: 'Desligue e ligue de volta pelo número do verso do cartão. Banco não pede senha, código nem transferência.',
    priority: 1,
  },
  {
    id: 'limite-pix',
    group: 'Dinheiro e golpes',
    title: 'Reduzir o limite do Pix e ativar alertas de transação',
    detail: 'Em Configurações do aplicativo do banco. Limites menores diminuem o prejuízo se algo der errado.',
    priority: 2,
  },
  {
    id: 'palavra-codigo',
    group: 'Dinheiro e golpes',
    title: 'Combinar uma palavra-código com a família',
    detail: 'Serve para confirmar pedidos urgentes de ajuda, inclusive contra voz ou vídeo falsos feitos por IA.',
    priority: 2,
  },
  // Celular e aplicativos
  {
    id: 'bloqueio-tela',
    group: 'Celular e aplicativos',
    title: 'Bloqueio de tela forte e localizador do aparelho ligado',
    detail: 'Use senha de 6 dígitos ou mais, ou biometria, e mantenha “Encontre meu dispositivo” (Android) ou “Buscar” (iPhone) ativo.',
    priority: 1,
  },
  {
    id: 'celular-seguro',
    group: 'Celular e aplicativos',
    title: 'Cadastrar o celular no Celular Seguro',
    detail: 'Cadastre antes de precisar. Em caso de roubo, você aciona o alerta e pede bloqueios com rapidez.',
    priority: 2,
  },
  {
    id: 'atualizar',
    group: 'Celular e aplicativos',
    title: 'Manter sistema e aplicativos atualizados',
    detail: 'As atualizações corrigem falhas que criminosos exploram. Ative as atualizações automáticas.',
    priority: 2,
  },
  {
    id: 'lojas-oficiais',
    group: 'Celular e aplicativos',
    title: 'Instalar aplicativos só pelas lojas oficiais e revisar permissões',
    detail: 'Desconfie de arquivos .apk recebidos por mensagem e de aplicativos que pedem acessibilidade sem motivo.',
    priority: 2,
  },
  // Privacidade
  {
    id: 'perfis-privados',
    group: 'Privacidade',
    title: 'Revisar a privacidade das redes sociais',
    detail: 'Perfil fechado, sem endereço, sem fotos de documentos, cartões ou passagens.',
    priority: 2,
  },
  {
    id: 'wifi',
    group: 'Privacidade',
    title: 'Evitar banco e compras em Wi-Fi público',
    detail: 'Use os dados móveis para assuntos sensíveis quando estiver fora de casa.',
    priority: 3,
  },
  {
    id: 'registrato',
    group: 'Privacidade',
    title: 'Consultar o Registrato para ver o que existe em meu CPF',
    detail: 'Mostra contas, cartões e empréstimos no seu nome. Vale conferir de tempos em tempos.',
    priority: 3,
  },
  {
    id: 'backup',
    group: 'Privacidade',
    title: 'Fazer cópia de segurança de fotos e documentos',
    detail: 'Guardar uma cópia fora do aparelho protege contra perda, roubo e sequestro de arquivos (ransomware).',
    priority: 3,
  },
  // Família
  {
    id: 'conversar-familia',
    group: 'Família',
    title: 'Conversar com crianças, adolescentes e idosos da família sobre golpes',
    detail: 'Mostre os exemplos deste site. Combine que, diante de dúvida, eles perguntam antes de clicar ou pagar.',
    priority: 2,
  },
];
