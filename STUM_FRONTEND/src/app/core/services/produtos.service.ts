import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface Produto {
  nome: string;
  preco: number;
  imagem: string;
  imagens?: string[];
  tags?: string[];
  descricao: string;
  trailerUrl: string;
}

interface SteamAppDetails {
  success: boolean;
  data?: {
    name?: string;
    header_image?: string;
    short_description?: string;
    genres?: Array<{ description: string }>;
    categories?: Array<{ description: string }>;
    screenshots?: Array<{ path_thumbnail: string; path_full: string }>;
    movies?: Array<{
      mp4?: { max?: string; '480'?: string };
      dash_h264?: string;
      thumbnail?: string;
    }>;
  };
}

const STEAM_APP_IDS: Record<string, number> = {
  'GTA V': 271590,
  'EA Sports FC 26': 3405690,
  'NBA 2K26': 3472040,
  'Forza Horizon 6': 2483190,
  Minecraft: 1672970,
  'Cyberpunk 2077': 1091500,
  'Red Dead Redemption 2': 1174180,
  'Spider-Man: Miles Morales': 1817190,
  'Call of Duty: Modern Warfare II': 1938090,
  'God of War Ragnarök': 2322010,
  'Persona 5 Royal': 1687950,
  'Hades II': 1145350,
  'The Last of Us Part II': 2531310,
  'Red Dead Redemption': 2668510,
  'Stardew Valley': 413150,
  'Horizon Forbidden West': 2420110,
  'Dragon Ball Z: Kakarot': 851850,
  Palworld: 1623730,
  Peak: 3527290,
  Bully: 12200,
  'Library of Ruina': 1256670,
  'The Witcher 3: Wild Hunt': 292030,
  'Baldur\'s Gate 3': 1086940,
  'Persona 3 Reload': 2161700
  , 'Elden Ring': 1245620
  , Sekiro: 814380
  , 'Hollow Knight': 367520
  , 'Helldivers 2': 553850
  , 'Danganronpa: Trigger Happy Havoc': 413410
  , 'Danganronpa 2: Goodbye Despair': 413420
  , 'Danganronpa V3: Killing Harmony': 567640
  , 'Danganronpa 2x2': 3751230
  , 'Persona 4 Revival': 2963950
  , 'Dragon Ball Xenoverse 2': 454650
  , 'Dragon Ball FighterZ': 678950
  , 'Dragon Ball: Sparking! ZERO': 1790600
  , 'Naruto Shippuden: Ultimate Ninja Storm 4': 349040
  , 'Metaphor: ReFantazio': 2679460
  , 'Sonic X Shadow Generations': 2513280
  , 'Limbus Company': 1973530
  , Cuphead: 268910
  , Undertale: 391540
  , Deltarune: 1671210
  , Terraria: 105600
  , 'Apollo Justice: Ace Attorney Trilogy': 2187220
  , 'The Great Ace Attorney Chronicles': 1158850
  , 'Ace Attorney Investigations Collection': 2401970
  , 'THE KING OF FIGHTERS XV': 1498570
  , 'Devil May Cry HD Collection': 631510
  , 'Yakuza 0': 638970
  , 'Lies of P': 1627720
  , 'Life is Strange': 319630
  , 'Shin Megami Tensei V: Vengeance': 1875830
  , 'Resident Evil 4': 2050650
  , 'Tomb Raider: Legacy of Atlantis': 3558670
};

@Injectable({
  providedIn: 'root'
})
export class ProdutosService {

  private http = inject(HttpClient);

  carregandoSteam = signal(false);

  erroSteam = signal(false);

  produtos = signal<Produto[]>([

    // =====================================================
    // GTA V
    // =====================================================

    {
      nome: 'GTA V',
      preco: 99.90,
      imagem: 'https://i.pinimg.com/1200x/dc/09/8f/dc098f0532de3c000039bda2b1a4e546.jpg',
      descricao: 'Viva uma aventura de mundo aberto em Los Santos, acompanhando três protagonistas envolvidos em crimes, perseguições e grandes assaltos.',
      trailerUrl: 'https://www.youtube.com/embed/QkkoHAzjnUs'
    },

    // =====================================================
    // MINECRAFT
    // =====================================================

    {
      nome: 'Minecraft',
      preco: 89.90,
      imagem: 'https://i.pinimg.com/1200x/01/fc/90/01fc9003bf564ec8fdbde7a5daf1f5c6.jpg',
      descricao: 'Explore mundos gerados aleatoriamente, construa estruturas, enfrente criaturas e crie sua própria aventura usando milhares de blocos.',
      trailerUrl: 'https://www.youtube.com/embed/MmB9b5njVbA'
    },

    // =====================================================
    // EA SPORTS FC 26
    // =====================================================

    {
      nome: 'EA Sports FC 26',
      preco: 299.90,
      imagem: 'https://i.pinimg.com/1200x/dc/50/5e/dc505e34e5d590d2bd42f06deb1139d0.jpg',
      descricao: 'Entre em campo e monte seu time dos sonhos em uma experiência de futebol com clubes, jogadores e competições de todo o mundo.',
      trailerUrl: 'https://www.youtube.com/embed/0xOMBM0ec6w'
    },

    // =====================================================
    // CYBERPUNK 2077
    // =====================================================

    {
      nome: 'Cyberpunk 2077',
      preco: 149.90,
      imagem: 'https://i.pinimg.com/736x/54/55/3a/54553ae6aac2bc99af609b710df9966c.jpg',
      descricao: 'Explore Night City como V, um mercenário em busca de poder, fama e respostas em uma sociedade futurista dominada pela tecnologia.',
      trailerUrl: 'https://www.youtube.com/embed/8X2kIfS6fb8'
    },

    // =====================================================
    // RED DEAD REDEMPTION 2
    // =====================================================

    {
      nome: 'Red Dead Redemption 2',
      preco: 299.90,
      imagem: 'https://i.pinimg.com/1200x/7f/6d/48/7f6d48a99cc9352ec7f41f0a970777ee.jpg',
      descricao: 'Acompanhe Arthur Morgan e a gangue Van der Linde em uma jornada pelo Velho Oeste, marcada por escolhas, lealdade e sobrevivência.',
      trailerUrl: 'https://www.youtube.com/embed/eaW0tYpxyp0'
    },

    // =====================================================
    // SPIDER-MAN: MILES MORALES
    // =====================================================

    {
      nome: 'Spider-Man: Miles Morales',
      preco: 189.90,
      imagem: 'https://i.pinimg.com/1200x/28/9f/65/289f653846a514ebda29903240340e79.jpg',
      descricao: 'Assuma o papel de Miles Morales e use seus poderes para proteger Nova York enquanto aprende o que significa ser um verdadeiro Homem-Aranha.',
      trailerUrl: 'https://www.youtube.com/embed/T03PxxuCfDA'
    },

    // =====================================================
    // CALL OF DUTY
    // =====================================================

    {
      nome: 'Call of Duty: Modern Warfare II',
      preco: 289.90,
      imagem: 'https://i.pinimg.com/736x/dd/9c/20/dd9c20bea515e793e50484897ee77d75.jpg',
      descricao: 'Participe de operações militares intensas ao lado da Task Force 141 em uma campanha repleta de ação, estratégia e combate.',
      trailerUrl: 'https://www.youtube.com/embed/bH1lHCirCGI'
    },

    // =====================================================
    // GOD OF WAR RAGNARÖK
    // =====================================================

    {
      nome: 'God of War Ragnarök',
      preco: 449.90,
      imagem: 'https://i.pinimg.com/736x/23/e9/47/23e947f42e531c4ec013099457b287c8.jpg',
      descricao: 'Kratos e Atreus enfrentam novos desafios enquanto percorrem os reinos nórdicos e tentam impedir o destino anunciado do Ragnarök.',
      trailerUrl: 'https://www.youtube.com/embed/EE-4GvjKcfs'
    },

    // =====================================================
    // PERSONA 5 ROYAL
    // =====================================================

    {
      nome: 'Persona 5 Royal',
      preco: 99.90,
      imagem: 'https://i.pinimg.com/736x/5d/3f/7f/5d3f7f83844b22325eea188ad52ff27d.jpg',
      descricao: 'Forme os Phantom Thieves, explore masmorras e enfrente as sombras enquanto vive uma história envolvente durante seu período escolar.',
      trailerUrl: 'https://www.youtube.com/embed/SKpSpvFCZRw'
    },

    // =====================================================
    // HADES II
    // =====================================================

    {
      nome: 'Hades II',
      preco: 119.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1145350/header.jpg',
      descricao: 'Lute além do submundo usando feitiçaria sombria para enfrentar o deus dos mortos nesta sequência roguelike de ação.',
      trailerUrl: 'https://www.youtube.com/'
    },

    // =====================================================
    // THE LAST OF US PART II
    // =====================================================

    {
      nome: 'The Last of Us Part II',
      preco: 149.90,
      imagem: 'https://i.pinimg.com/736x/fc/ac/58/fcac58058f7437fe5134761ec4ba443c.jpg',
      descricao: 'Uma jornada intensa de sobrevivência e vingança acompanha Ellie por um mundo devastado, explorando as consequências de suas escolhas.',
      trailerUrl: 'https://www.youtube.com/embed/II5UsqP2JAk'
    },

    // =====================================================
    // RED DEAD REDEMPTION
    // =====================================================

    {
      nome: 'Red Dead Redemption',
      preco: 299.90,
      imagem: 'https://i.pinimg.com/736x/0e/ff/51/0eff51f0c00fcb0ea454b81118cedaa4.jpg',
      descricao: 'Acompanhe John Marston em uma jornada pelo Velho Oeste enquanto ele tenta encontrar antigos companheiros e enfrentar seu passado.',
      trailerUrl: 'https://www.youtube.com/embed/-o7rES_3ymA'
    },

    // =====================================================
    // STARDEW VALLEY
    // =====================================================

    {
      nome: 'Stardew Valley',
      preco: 39.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/413150/header.jpg',
      descricao: 'Construa uma nova vida no campo, cultive a terra, conheca a comunidade e explore um vale cheio de descobertas.',
      trailerUrl: 'https://www.youtube.com/'
    },

    // =====================================================
    // HORIZON FORBIDDEN WEST
    // =====================================================

    {
      nome: 'Horizon Forbidden West',
      preco: 289.90,
      imagem: 'https://i.pinimg.com/736x/66/71/cb/6671cb7fd1059ebc945d28118b1b41a9.jpg',
      descricao: 'Aloy viaja para uma região desconhecida do Oeste Proibido para descobrir a origem de uma ameaça que pode destruir toda a vida na Terra.',
      trailerUrl: 'https://www.youtube.com/embed/Lq594XmpPBg'
    },

    // =====================================================
    // PRAGMATA
    // =====================================================

    {
      nome: 'Pragmata',
      preco: 449.90,
      imagem: 'https://i.pinimg.com/736x/ac/b8/ec/acb8ec1adaf84624b6e687ec1dfed744.jpg',
      descricao: 'Uma aventura de ficção científica ambientada em um futuro misterioso, combinando exploração, tecnologia e uma história cheia de mistérios.',
      trailerUrl: 'https://www.youtube.com/embed/xoxCboik0Is'
    },

    // =====================================================
    // PEAK
    // =====================================================

    {
      nome: 'Peak',
      preco: 19.90,
      imagem: 'https://i.pinimg.com/1200x/0a/8c/a6/0a8ca64a0d3d438c4384ce5dcd084f28.jpg',
      descricao: 'Uma experiência de jogo imersiva que combina elementos de ação e aventura em um ambiente visualmente impressionante.',
      trailerUrl: 'https://www.youtube.com/embed/D6io5XZWBHk'
    },

    // =====================================================
    // TOMB RAIDER
    // =====================================================

    {
      nome: 'Tomb Raider: Legacy of Atlantis',
      preco: 99.90,
      imagem: 'https://i.pinimg.com/1200x/75/3e/ec/753eec22647413efe9907cd8c29aa888.jpg',
      descricao: 'Acompanhe Lara Croft em uma jornada épica de exploração, resolução de enigmas e combate enquanto ela descobre segredos antigos e enfrenta perigos mortais.',
      trailerUrl: 'https://www.youtube.com/embed/1lJBNZ1Dk6k'
    },

    // =====================================================
    // DRAGON BALL Z
    // =====================================================

    {
      nome: 'Dragon Ball Z: Kakarot',
      preco: 149.90,
      imagem: 'https://i.pinimg.com/736x/26/34/6f/26346fb7df0586dc18045f4a0f883935.jpg',
      descricao: 'Reviva a história de Goku e seus amigos em uma aventura épica que combina ação, exploração e batalhas intensas no universo de Dragon Ball Z.',
      trailerUrl: 'https://www.youtube.com/embed/1Y-A1kUCvzY'
    },

    // =====================================================
    // PALWORLD
    // =====================================================

    {
      nome: 'Palworld',
      preco: 199.90,
      imagem: 'https://i.pinimg.com/1200x/f8/d0/fc/f8d0fcf868c431e6914500f47c220c82.jpg',
      descricao: 'Explore um mundo aberto cheio de criaturas chamadas Pals, capture e treine-os, construa sua própria fazenda e enfrente desafios em uma aventura única.',
      trailerUrl: 'https://www.youtube.com/embed/-gDRefbthKM'
    },

    // =====================================================
    // BULLY
    // =====================================================

    {
      nome: 'Bully',
      preco: 99.90,
      imagem: 'https://i.pinimg.com/1200x/20/03/42/2003423726c658cb539d2b3b352ec7ec.jpg',
      descricao: 'Entre na vida de um estudante problemático em uma escola particular, enfrentando desafios, fazendo amigos e lidando com a vida adolescente em uma narrativa envolvente.',
      trailerUrl: 'https://www.youtube.com/embed/w6wXVLrISD0'
    },

    // =====================================================
    // LIBRARY OF RUINA
    // =====================================================

    {
      nome: 'Library of Ruina',
      preco: 65.90,
      imagem: 'https://i.pinimg.com/736x/d7/27/ce/d727ce1ef3b84586e42ce70362816e1c.jpg',
      descricao: 'É um RPG de combate estratégico e construção de baralhos da Project Moon. Na história, a inteligência artificial Angela cria uma misteriosa biblioteca após os eventos de Lobotomy Corporation. Com a ajuda do relutante fixer Roland, ela atrai "convidados" da perigosa Cidade para lutas em forma de palco, transformando os derrotados em livros para expandir a biblioteca e buscar o livro perfeito.',
      trailerUrl: 'https://www.youtube.com/embed/XPLRzHzp3qo'
    },

    // =====================================================
    // THE WITCHER 3
    // =====================================================

    {
      nome: 'The Witcher 3: Wild Hunt',
      preco: 150.00,
      imagem: 'https://i.pinimg.com/1200x/e0/54/d9/e054d916bdd76bc405b472af7bd9a2bb.jpg',
      descricao: 'Assuma o papel de Geralt de Rívia, um caçador de monstros, em uma jornada épica por um mundo aberto repleto de escolhas morais, criaturas perigosas e intrigas políticas.',
      trailerUrl: 'https://www.youtube.com/embed/c0i88t0Kacs'
    },

    // =====================================================
    // NBA 2K26
    // =====================================================

    {
      nome: 'NBA 2K26',
      preco: 300,
      imagem: 'https://i.pinimg.com/736x/2b/76/2f/2b762f33f7daf2f54883965b4b784145.jpg',
      descricao: 'NBA 2K26 é a mais recente edição da popular série de jogos de basquete, oferecendo gráficos realistas, jogabilidade aprimorada e modos de jogo envolventes para fãs do esporte.',
      trailerUrl: 'https://www.youtube.com/embed/zY1dEu7nGKc'
    },

    // =====================================================
    // BALDUR'S GATE 3
    // =====================================================

    {
      nome: "Baldur's Gate 3",
      preco: 299.90,
      imagem: 'https://i.pinimg.com/736x/34/31/71/343171dfb67c7677b9b445be47a04b24.jpg',
      descricao: 'Entre em um mundo de fantasia épica onde suas escolhas moldam a história. Assuma o papel de um herói em uma jornada cheia de desafios, alianças e traições.',
      trailerUrl: 'https://www.youtube.com/embed/1T22wNvoNiU'
    },

    // =====================================================
    // FORZA HORIZON 6
    // =====================================================

    {
      nome: 'Forza Horizon 6',
      preco: 299.90,
      imagem: 'https://i.pinimg.com/1200x/64/ec/93/64ec93ba663ca10e25fc11d00e463dc1.jpg',
      descricao: 'Explore um mundo aberto de corridas emocionantes, personalização de carros e desafios em uma experiência de condução imersiva.',
      trailerUrl: 'https://www.youtube.com/embed/oYhaW-Vr4wg'
    },

    // =====================================================
    // PERSONA 3 RELOAD
    // =====================================================

    {
      nome: 'Persona 3 Reload',
      preco: 299.00,
      imagem: 'https://i.pinimg.com/1200x/1e/4e/73/1e4e736aa9e92c51390a0344bb9d4f79.jpg',
      descricao: 'Persona 3 Reload acompanha um estudante transferido que se junta à escola Gekkoukan e descobre a "Hora Sombria", uma hora oculta entre um dia e outro. Ele desperta o poder de invocar "Personas" e se une ao grupo SEES para explorar a torre Tártaro, combater as Sombras e impedir o fim do mundo.',
      trailerUrl: 'https://www.youtube.com/embed/DG_gy1Tecco'
    },

    // =====================================================
    // NOVOS JOGOS STEAM
    // =====================================================

    {
      nome: 'Elden Ring',
      preco: 249.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
      descricao: 'Explore as Terras Intermedias, enfrente chefes colossais e construa seu proprio caminho em uma aventura de fantasia sombria.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Sekiro',
      preco: 229.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/814380/header.jpg',
      descricao: 'Use a furtividade, a espada e a ressurreicao para resgatar seu mestre em uma jornada de combate preciso no Japao feudal.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Hollow Knight',
      preco: 46.99,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/367520/header.jpg',
      descricao: 'Desbrave um reino subterraneo em ruinas, enfrente criaturas estranhas e descubra os segredos de Hallownest.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Helldivers 2',
      preco: 199.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/553850/header.jpg',
      descricao: 'Junte-se a outros soldados em missoes cooperativas intensas para defender a Super-Terra contra ameacas alienigenas.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Danganronpa: Trigger Happy Havoc',
      preco: 39.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/413410/header.jpg',
      descricao: 'Investigue crimes, encontre contradicoes e sobreviva a julgamentos mortais dentro da Academia Hope Peak.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Danganronpa 2: Goodbye Despair',
      preco: 39.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/413420/header.jpg',
      descricao: 'Uma excursao tropical se transforma em um jogo mortal de investigacao, no qual cada pista pode decidir quem sobrevive.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Danganronpa V3: Killing Harmony',
      preco: 59.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/567640/header.jpg',
      descricao: 'Novos estudantes supertalentosos sao presos em outro jogo de morte, cheio de misterios, mentiras e julgamentos.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Danganronpa 2x2',
      preco: 99.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3751230/header.jpg',
      descricao: 'Uma nova colecao de misterios e julgamentos chega com dois jogos de Danganronpa em uma experiencia especial.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Persona 4 Revival',
      preco: 299.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2963950/header.jpg',
      descricao: 'Retorne a Inaba para investigar misterios e enfrentar um mundo oculto em uma nova versao da historia de Persona 4.',
      trailerUrl: 'https://www.youtube.com/'
    },

    {
      nome: 'Dragon Ball Xenoverse 2', preco: 119.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/454640/header.jpg',
      descricao: 'Defenda a historia de Dragon Ball em batalhas e missoes com seu proprio guerreiro.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Dragon Ball FighterZ', preco: 99.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/678950/header.jpg',
      descricao: 'Participe de combates de luta em equipes com os maiores guerreiros de Dragon Ball.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Dragon Ball: Sparking! ZERO', preco: 249.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1790600/header.jpg',
      descricao: 'Reviva batalhas lendarias em arenas destrutiveis com um elenco enorme de personagens.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Naruto Shippuden: Ultimate Ninja Storm 4', preco: 119.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/349040/header.jpg',
      descricao: 'Acompanhe o confronto final de Naruto e seus aliados em combates cinematograficos.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Metaphor: ReFantazio', preco: 249.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2679460/header.jpg',
      descricao: 'Viaje por um reino fantastico e lute para conquistar o trono em um RPG dos criadores de Persona.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Sonic X Shadow Generations', preco: 199.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2513280/header.jpg',
      descricao: 'Corra por fases classicas e modernas em uma aventura que une Sonic e Shadow.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Limbus Company', preco: 0,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1973530/header.jpg',
      descricao: 'Comande os Sinners em uma viagem por uma cidade distopica cheia de combates e misterios.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Cuphead', preco: 59.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/268910/header.jpg',
      descricao: 'Enfrente chefes desafiadores em uma aventura desenhada com a estetica das animacoes dos anos 1930.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Undertale', preco: 19.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/391540/header.jpg',
      descricao: 'Explore um mundo subterraneo onde suas escolhas mudam a historia e o destino dos personagens.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Deltarune', preco: 73.99,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1671210/header.jpg',
      descricao: 'Entre em um mundo misterioso e forme um grupo de herois em uma aventura narrativa por capitulos.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Terraria', preco: 39.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/105600/header.jpg',
      descricao: 'Cave, construa, crie equipamentos e enfrente criaturas em um sandbox 2D cheio de possibilidades.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Apollo Justice: Ace Attorney Trilogy', preco: 149.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1908170/header.jpg',
      descricao: 'Investigue casos, interrogue testemunhas e encontre contradicoes em tres aventuras juridicas.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'The Great Ace Attorney Chronicles', preco: 149.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1158850/header.jpg',
      descricao: 'Resolva casos no Japao e na Inglaterra em uma historia de tribunal cheia de reviravoltas.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Ace Attorney Investigations Collection', preco: 149.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2401970/header.jpg',
      descricao: 'Assuma o papel de Miles Edgeworth e investigue cenas de crime para descobrir a verdade.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'THE KING OF FIGHTERS XV', preco: 149.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1498570/header.jpg',
      descricao: 'Monte seu trio e dispute combates tecnicos com lutadores classicos e novos da serie KOF.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Devil May Cry HD Collection', preco: 79.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/631510/header.jpg',
      descricao: 'Use estilo, armas e poderes demoniacos em tres classicos de acao protagonizados por Dante.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Yakuza 0', preco: 79.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/638970/header.jpg',
      descricao: 'Viva uma historia de crime, lealdade e ambicao nas ruas de Kamurocho e Sotenbori.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Lies of P', preco: 199.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1627720/header.jpg',
      descricao: 'Explore uma cidade sombria inspirada em Pinocchio e enfrente maquinas em combates exigentes.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Life is Strange', preco: 59.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/319630/header.jpg',
      descricao: 'Use um poder de voltar no tempo e enfrente as consequencias de cada escolha.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Shin Megami Tensei V: Vengeance', preco: 249.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1875830/header.jpg',
      descricao: 'Sobreviva a uma Tóquio devastada, recrute demonios e decida o destino do mundo.', trailerUrl: 'https://www.youtube.com/'
    },
    {
      nome: 'Resident Evil 4', preco: 199.90,
      imagem: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2050650/header.jpg',
      descricao: 'Resgate a filha do presidente em uma jornada de terror, combate e sobrevivencia.', trailerUrl: 'https://www.youtube.com/'
    }

  ]);

  constructor() {
    this.enriquecerComSteam();
  }

  private enriquecerComSteam(): void {
    const consultas = this.produtos().map((produto) => {
      const appId = STEAM_APP_IDS[produto.nome];

      if (!appId) {
        return of({ produto, detalhes: null });
      }

      return this.http
        .get<Record<string, SteamAppDetails>>(
          `/steam-api/api/appdetails?appids=${appId}&l=brazilian&cc=br`
        )
        .pipe(
          map((resposta) => ({
            produto,
            detalhes: resposta[appId]?.data ?? null
          })),
          catchError(() => of({ produto, detalhes: null }))
        );
    });

    this.carregandoSteam.set(true);

    forkJoin(consultas).subscribe((resultados) => {
      const houveDadosSteam = resultados.some(({ detalhes }) => detalhes);

      this.produtos.set(
        resultados.map(({ produto, detalhes }) => {
          if (!detalhes) {
            return produto;
          }

          const imagens = [
            detalhes.header_image,
            ...(detalhes.screenshots ?? []).map(
              (screenshot) => screenshot.path_full
            )
          ].filter((imagem): imagem is string => Boolean(imagem));

          const trailerSteam = detalhes.movies
            ?.map((movie) =>
              movie.mp4?.max ??
              movie.mp4?.['480'] ??
              movie.dash_h264
            )
            .find((trailer): trailer is string => Boolean(trailer));

          return {
            ...produto,
            imagem: detalhes.header_image ?? produto.imagem,
            imagens: imagens.length > 0 ? imagens : produto.imagens,
            tags: this.obterTagsSteam(detalhes),
            descricao: produto.descricao,
            trailerUrl: trailerSteam ?? produto.trailerUrl
          };
        })
      );

      this.erroSteam.set(!houveDadosSteam);
      this.carregandoSteam.set(false);
    });
  }

  private obterTagsSteam(detalhes: NonNullable<SteamAppDetails['data']>): string[] {
    const traducoes: Record<string, string> = {
      'Single-player': 'Um jogador',
      'Multi-player': 'Multijogador',
      'Co-op': 'Cooperativo',
      'Online Co-op': 'Cooperativo online',
      'Steam Achievements': 'Conquistas Steam',
      'Full controller support': 'Controle completo',
      'Steam Cloud': 'Salvamento na nuvem',
      'Remote Play Together': 'Jogo remoto'
    };

    const tags = [
      ...(detalhes.genres ?? []).map((genre) => genre.description),
      ...(detalhes.categories ?? []).map((category) => category.description)
    ]
      .filter((tag) => !this.ehRecursoDaSteam(tag))
      .map((tag) => traducoes[tag] ?? tag);

    return [...new Set(tags)].slice(0, 5);
  }

  private ehRecursoDaSteam(tag: string): boolean {
    return /steam|controller|family sharing|achievements|cloud|remote play|trading cards|workshop|steamvr|stats/i.test(tag);
  }

  private limparDescricao(descricao: string): string {
    return descricao
      .replace(/<[^>]*>/g, ' ')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }


  // =========================================================
  // ALTERAR PREÇO
  // =========================================================

  alterarPreco(
    nome: string,
    novoPreco: number
  ): void {

    this.produtos.update(produtos =>

      produtos.map(produto =>

        produto.nome === nome

          ? {
              ...produto,
              preco: novoPreco
            }

          : produto

      )

    );

  }

}