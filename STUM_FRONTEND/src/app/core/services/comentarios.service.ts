import {
  Injectable,
  computed,
  signal
} from '@angular/core';


export interface Comentario {
  id: string;
  produtoNome: string;
  usuario: string;
  texto: string;
  estrelas: number;
  data: string;
}


@Injectable({
  providedIn: 'root'
})
export class ComentariosService {

  private readonly STORAGE_KEY = 'stum.comentarios';


  private comentariosSignal =
    signal<Comentario[]>(
      this.carregarComentarios()
    );


  comentarios =
    this.comentariosSignal.asReadonly();


  totalComentarios = computed(
    () => this.comentariosSignal().length
  );


  private carregarComentarios(): Comentario[] {

    try {

      const dados =
        localStorage.getItem(
          this.STORAGE_KEY
        );


      if (!dados) {
        return [];
      }


      return JSON.parse(dados);

    } catch (error) {

      console.error(
        'Erro ao carregar comentários:',
        error
      );

      return [];

    }

  }


  private salvarNoStorage(
    comentarios: Comentario[]
  ): void {

    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(comentarios)
    );

  }


  adicionar(
    produtoNome: string,
    usuario: string,
    texto: string,
    estrelas: number
  ): void {

    const novoComentario: Comentario = {

      id: crypto.randomUUID(),

      produtoNome,

      usuario,

      texto,

      estrelas,

      data: new Date().toISOString()

    };


    const novaLista = [

      novoComentario,

      ...this.comentariosSignal()

    ];


    this.comentariosSignal.set(
      novaLista
    );


    this.salvarNoStorage(
      novaLista
    );

  }


  comentariosDoProduto(
    produtoNome: string
  ): Comentario[] {

    return this
      .comentariosSignal()
      .filter(

        comentario =>
          comentario.produtoNome === produtoNome

      );

  }


  remover(
    id: string
  ): void {

    const novaLista =
      this
        .comentariosSignal()
        .filter(

          comentario =>
            comentario.id !== id

        );


    this.comentariosSignal.set(
      novaLista
    );


    this.salvarNoStorage(
      novaLista
    );

  }

}